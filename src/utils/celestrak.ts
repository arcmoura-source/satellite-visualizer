import type { SatelliteMetadata } from '../data/satellites';

export interface CelesTrakGroup {
  id: string;
  name: string;
  groupKey: string;
  category: SatelliteMetadata['category'];
  description: string;
}

export const CELESTRAK_GROUPS: CelesTrakGroup[] = [
  {
    id: 'stations',
    name: 'Space Stations',
    groupKey: 'stations',
    category: 'stations',
    description: 'International Space Station (ISS), Tiangong (CSS), and active laboratory modules'
  },
  {
    id: 'geo',
    name: 'Geostationary Fleet (GEO)',
    groupKey: 'geo',
    category: 'communications',
    description: 'Active geostationary telecommunications and broadcast satellites in 35,786 km circular orbit'
  },
  {
    id: 'gps-ops',
    name: 'GPS Constellation (MEO)',
    groupKey: 'gps-ops',
    category: 'navigation',
    description: 'Operational fleet of NAVSTAR GPS satellites in 20,200 km Medium Earth Orbit'
  },
  {
    id: 'galileo',
    name: 'Galileo Constellation (MEO)',
    groupKey: 'galileo',
    category: 'navigation',
    description: 'European high-precision civil navigation constellation in 23,222 km Medium Earth Orbit'
  },
  {
    id: 'glo-ops',
    name: 'GLONASS Constellation (MEO)',
    groupKey: 'glo-ops',
    category: 'navigation',
    description: 'Russian Federation operational navigation satellite constellation in 19,100 km MEO orbit'
  },
  {
    id: 'weather',
    name: 'Active Weather Satellites',
    groupKey: 'weather',
    category: 'weather',
    description: 'Operational meteorological satellites in LEO and GEO (NOAA, GOES, MetOp, Meteosat)'
  },
  {
    id: 'starlink',
    name: 'Starlink Constellation',
    groupKey: 'starlink',
    category: 'communications',
    description: 'SpaceX low-latency broadband internet constellation in Low Earth Orbit'
  },
  {
    id: 'science',
    name: 'Science & Astrophysics',
    groupKey: 'science',
    category: 'science',
    description: 'Space observatories, astrophysical research, and international exploration missions'
  },
  {
    id: 'visual',
    name: '100 Brightest Satellites',
    groupKey: 'visual',
    category: 'science',
    description: 'Brightest satellites visible from Earth with the naked eye'
  }
];

export async function fetchCelesTrakTLEs(
  groupKey: string,
  category: SatelliteMetadata['category'],
  limit: number = 500
): Promise<SatelliteMetadata[]> {
  const directUrl = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${groupKey}&FORMAT=tle`;
  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(directUrl)}`;

  let text = '';
  try {
    const res = await fetch(directUrl);
    if (res.ok) {
      text = await res.text();
    } else {
      throw new Error(`Direct fetch failed with status ${res.status}`);
    }
  } catch {
    // Fallback to proxy
    try {
      const res = await fetch(proxyUrl);
      if (res.ok) {
        text = await res.text();
      }
    } catch (proxyErr) {
      console.error('Failed to fetch from both direct and proxy CelesTrak:', proxyErr);
      return [];
    }
  }

  if (!text) return [];

  return parseTLEText(text, category, limit);
}

export function parseTLEText(
  tleData: string,
  defaultCategory: SatelliteMetadata['category'],
  limit: number = 500
): SatelliteMetadata[] {
  const lines = tleData.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const result: SatelliteMetadata[] = [];

  for (let i = 0; i < lines.length - 2 && result.length < limit; i += 3) {
    const nameLine = lines[i];
    const line1 = lines[i + 1];
    const line2 = lines[i + 2];

    if (!line1.startsWith('1 ') || !line2.startsWith('2 ')) {
      continue;
    }

    const noradId = parseInt(line1.substring(2, 7).trim(), 10);
    const epochYearShort = parseInt(line1.substring(18, 20).trim(), 10);
    const launchYear = epochYearShort > 50 ? 1900 + epochYearShort : 2000 + epochYearShort;
    const currentYear = new Date().getFullYear();
    const age = Math.max(0, currentYear - launchYear);

    // Infer category and country from name or designator
    let category = defaultCategory;
    const nameUpper = nameLine.toUpperCase();
    if (nameUpper.includes('STARLINK')) category = 'communications';
    else if (nameUpper.includes('ISS') || nameUpper.includes('TIANGONG') || nameUpper.includes('CSS')) category = 'stations';
    else if (nameUpper.includes('NAVSTAR') || nameUpper.includes('GPS') || nameUpper.includes('GALILEO') || nameUpper.includes('BEIDOU') || nameUpper.includes('GLONASS') || nameUpper.includes('COSMOS')) category = 'navigation';
    else if (nameUpper.includes('GOES') || nameUpper.includes('METEOR') || nameUpper.includes('NOAA') || nameUpper.includes('METOP') || nameUpper.includes('METEOSAT') || nameUpper.includes('HIMAWARI')) category = 'weather';
    else if (nameUpper.includes('SENTINEL') || nameUpper.includes('LANDSAT') || nameUpper.includes('TERRA') || nameUpper.includes('AQUA')) category = 'earth';
    else if (nameUpper.includes('SES') || nameUpper.includes('INTELSAT') || nameUpper.includes('EUTELSAT') || nameUpper.includes('INMARSAT') || nameUpper.includes('ASTRA') || nameUpper.includes('VIASAT')) category = 'communications';

    // Infer country and manufacturer
    let country = 'International';
    let countryCode = 'UN';
    let manufacturer = 'Aerospace Consortium';
    let hasPropulsion = true;
    let propType = 'Chemical Monopropellant / Cold Gas';
    let propDetails = 'Reaction control thrusters for orbit insertion, drag makeup, and station-keeping.';

    if (nameUpper.includes('STARLINK')) {
      country = 'United States';
      countryCode = 'US';
      manufacturer = 'SpaceX';
      propType = 'Hall-Effect Electric Ion Thruster (Argon / Krypton)';
      propDetails = 'High-efficiency electric propulsion for orbit raising, station-keeping, and autonomous collision avoidance.';
    } else if (nameUpper.includes('ISS')) {
      country = 'International (USA, Russia, Europe, Japan, Canada)';
      countryCode = 'UN';
      manufacturer = 'Boeing, Roscosmos, NASA, ESA, JAXA';
      propType = 'Hypergolic Bipropellant (UDMH / NTO)';
      propDetails = 'Zvezda service module engines and visiting Progress resupply vehicles for regular orbit reboost.';
    } else if (nameUpper.includes('TIANGONG')) {
      country = 'China';
      countryCode = 'CN';
      manufacturer = 'CAST (China Academy of Space Technology)';
      propType = 'Hybrid: Chemical Bipropellant + LHT-100 Hall Thrusters';
      propDetails = 'Four high-efficiency electric ion engines supplemented by chemical RCS thrusters.';
    } else if (nameUpper.includes('GALILEO') || nameUpper.includes('GSAT')) {
      country = 'European Union / ESA';
      countryCode = 'EU';
      manufacturer = 'OHB System AG / SSTL';
      propType = 'Monopropellant Hydrazine (N2H4)';
      propDetails = 'Precision station-keeping thrusters maintaining 23,222 km MEO orbit.';
    } else if (nameUpper.includes('GLONASS') || (nameUpper.includes('COSMOS') && category === 'navigation')) {
      country = 'Russia';
      countryCode = 'RU';
      manufacturer = 'ISS Reshetnev';
      propType = 'Monopropellant Hydrazine';
      propDetails = 'Attitude control and orbital plane maintenance in 19,100 km MEO.';
    } else if (nameUpper.includes('SES') || nameUpper.includes('EUTELSAT') || nameUpper.includes('ASTRA') || nameUpper.includes('INMARSAT')) {
      country = 'European Union / Commercial';
      countryCode = 'EU';
      manufacturer = 'Thales Alenia Space / Airbus';
      propType = 'Electric Hall Thrusters / Chemical Bipropellant';
      propDetails = 'High-efficiency ion and chemical propulsion for geostationary station-keeping at 35,786 km.';
    } else if (nameUpper.includes('INTELSAT') || nameUpper.includes('VIASAT')) {
      country = 'United States';
      countryCode = 'US';
      manufacturer = 'Boeing / Maxar Technologies';
      propType = 'Liquid Bipropellant & Electric Ion';
      propDetails = 'Long-life station-keeping maintaining assigned geostationary longitude slot.';
    } else if (nameUpper.includes('METEOSAT')) {
      country = 'European Union / EUMETSAT';
      countryCode = 'EU';
      manufacturer = 'Thales Alenia Space / ESA';
      propType = 'Liquid Bipropellant (MMH / MON)';
      propDetails = 'GEO orbital slot maintenance and spin/3-axis stabilization.';
    } else if (nameUpper.includes('NOAA') || nameUpper.includes('GOES')) {
      country = 'United States (NOAA / NASA)';
      countryCode = 'US';
      manufacturer = 'Lockheed Martin / Ball Aerospace';
      propType = 'Monopropellant Hydrazine (N2H4)';
      propDetails = 'RCS thrusters for 3-axis attitude control and orbital slot station-keeping.';
    } else if (nameUpper.includes('GPS') || nameUpper.includes('NAVSTAR')) {
      country = 'United States (U.S. Space Force)';
      countryCode = 'US';
      manufacturer = 'Boeing / Lockheed Martin';
      propType = 'Monopropellant Hydrazine (N2H4)';
      propDetails = 'Spacecraft bus thrusters maintaining 12-hour semi-synchronous MEO constellation slots.';
    } else if (nameUpper.includes('HUBBLE')) {
      country = 'United States / ESA';
      countryCode = 'US';
      manufacturer = 'Lockheed Martin & Perkin-Elmer';
      hasPropulsion = false;
      propType = 'None (Reaction Wheels & Magnetic Torquers)';
      propDetails = 'Operates purely on momentum wheels to prevent thruster gas contamination of optical instruments.';
    }

    const satId = `sat-${noradId}-${result.length}`;

    result.push({
      id: satId,
      name: nameLine.trim(),
      noradId,
      category,
      manufacturer,
      launchSite: 'International Spaceport',
      launchVehicle: 'Commercial / Institutional Launch Vehicle',
      launchDate: `${launchYear}-01-01`,
      country,
      countryCode,
      ageYears: age,
      expectedLifetime: '5 to 15 years (depending on orbital regime)',
      status: 'Active',
      goal: `Operational spacecraft in Earth orbit supporting ${category === 'communications' ? 'global telecommunications and high-speed data relay' : category === 'weather' ? 'meteorological, storm, and atmospheric remote sensing' : category === 'navigation' ? 'geolocation, precision navigation, and timing (PNT)' : category === 'earth' ? 'high-resolution Earth observation and environmental monitoring' : 'scientific research and astronomical observation'}.`,
      technicalSpecs: {
        hardwareOnboard: [
          'RF telemetry, tracking, and commanding (TT&C) transponders',
          'Autonomous star trackers and three-axis magnetometers',
          'Active thermal control subsystem and rad-hardened flight avionics',
          'Photovoltaic solar arrays with lithium-ion energy storage'
        ],
        hasPropulsion,
        propulsionType: propType,
        propulsionDetails: propDetails,
        dryMassKg: 500,
        launchMassKg: 750,
        powerSystem: 'Silicon / GaAs photovoltaic solar arrays',
        solarPowerWatts: 2500,
        communicationBands: ['S-band', 'X-band', 'Ku-band'],
        computersAndAvionics: 'Redundant flight computing architecture with fault-tolerant CAN/SpaceWire bus.'
      },
      tleLine1: line1,
      tleLine2: line2
    });
  }

  return result;
}
