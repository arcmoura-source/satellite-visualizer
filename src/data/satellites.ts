export interface SatelliteMetadata {
  id: string;
  name: string;
  noradId: number;
  category: 'stations' | 'science' | 'earth' | 'navigation' | 'communications' | 'weather';
  manufacturer: string;
  launchSite: string;
  launchVehicle: string;
  launchDate: string;
  country: string;
  countryCode: string;
  ageYears: number;
  expectedLifetime: string;
  status: 'Active' | 'Operational' | 'Decommissioned' | 'Standby';
  goal: string;
  technicalSpecs: {
    hardwareOnboard: string[];
    hasPropulsion: boolean;
    propulsionType: string;
    propulsionDetails: string;
    dryMassKg: number;
    launchMassKg: number;
    powerSystem: string;
    solarPowerWatts: number;
    communicationBands: string[];
    computersAndAvionics: string;
  };
  tleLine1: string;
  tleLine2: string;
}

export const SATELLITE_CATALOG: SatelliteMetadata[] = [
  {
    id: 'iss',
    name: 'ISS (International Space Station)',
    noradId: 25544,
    category: 'stations',
    manufacturer: 'Boeing, RSC Energia, NASA, Roscosmos, ESA, JAXA, CSA',
    launchSite: 'Baikonur Cosmodrome, Kazakhstan (Site 1/5)',
    launchVehicle: 'Proton-K / Space Shuttle',
    launchDate: '1998-11-20',
    country: 'International (USA, Russia, Europe, Japan, Canada)',
    countryCode: 'UN',
    ageYears: 28,
    expectedLifetime: 'Extended operation until ~2030 (controlled deorbit)',
    status: 'Active',
    goal: 'Permanently inhabited orbital laboratory for multidisciplinary research in microgravity, human physiology, fluid physics, astrophysics, and testing critical hardware for future lunar and Mars missions.',
    technicalSpecs: {
      hardwareOnboard: [
        'Destiny and Columbus Laboratory Modules',
        'Japanese Kibo Module with external payload airlock',
        'Alpha Magnetic Spectrometer (AMS-02)',
        'Canadarm2 and Dextre Robotic Manipulators',
        'Cupola 7-window panoramic Earth observation dome',
        'Advanced ECLSS Life Support with 98% water recovery',
        'NICER (Neutron star Interior Composition Explorer)'
      ],
      hasPropulsion: true,
      propulsionType: 'Hypergolic Chemical Bipropellant (UDMH / NTO)',
      propulsionDetails: 'Main engines and RCS thrusters on Zvezda and Progress spacecraft for orbital reboosts and debris collision avoidance.',
      dryMassKg: 420000,
      launchMassKg: 450000,
      powerSystem: '8 pairs of giant silicon solar array wings + IROSA roll-out solar arrays',
      solarPowerWatts: 120000,
      communicationBands: ['S-band', 'Ku-band', 'Ka-band (via TDRSS)'],
      computersAndAvionics: 'Multiplexed fault-tolerant radiation-hardened 386/486 standard bus architecture networked via MIL-STD-1553B and fiber-optic Ethernet.'
    },
    tleLine1: '1 25544U 98067A   26057.91527778  .00016717  00000+0  10270-3 0  9025',
    tleLine2: '2 25544  51.6420 180.1245 0005432  65.1234 295.0123 15.49876543456781'
  },
  {
    id: 'tiangong',
    name: 'Tiangong (China Space Station / CSS)',
    noradId: 48274,
    category: 'stations',
    manufacturer: 'CAST (China Academy of Space Technology)',
    launchSite: 'Wenchang Satellite Launch Center, China',
    launchVehicle: 'Long March 5B',
    launchDate: '2021-04-29',
    country: 'China',
    countryCode: 'CN',
    ageYears: 5,
    expectedLifetime: '10 to 15 years (operational through 2036+)',
    status: 'Active',
    goal: 'Modular national space laboratory hosting cutting-edge microgravity physics experiments, Shenzhou crewed docking, Tianzhou cargo resupply, and servicing the Xuntian optical survey telescope.',
    technicalSpecs: {
      hardwareOnboard: [
        'Tianhe core module with multi-docking hub',
        'Wentian and Mengtian science experiment modules',
        '10.2-meter intelligent robotic arm with 7 degrees of freedom',
        'Cold atomic fountain clock rack (picosecond stability in microgravity)',
        'High-temperature material processing and sintering furnaces'
      ],
      hasPropulsion: true,
      propulsionType: 'Hybrid: Chemical Bipropellant + 4 Hall-Effect Ion Thrusters (LHT-100)',
      propulsionDetails: 'First crewed space station to employ electric Hall-effect ion propulsion for continuous orbital altitude maintenance, cutting fuel consumption by over 70%.',
      dryMassKg: 66000,
      launchMassKg: 70000,
      powerSystem: 'Flexible triple-junction Gallium Arsenide (GaAs) solar arrays',
      solarPowerWatts: 27000,
      communicationBands: ['S-band', 'Ka-band (via Tianlian tracking satellites)'],
      computersAndAvionics: 'Triple-modular redundant CAN-bus architecture with rad-hardened Loongson flight processors running SpaceOS RTOS.'
    },
    tleLine1: '1 48274U 21035A   26057.82031250  .00012540  00000+0  15420-3 0  9992',
    tleLine2: '2 48274  41.4720 120.3456 0003210 240.5432 119.4321 15.58912345265430'
  },
  {
    id: 'hubble',
    name: 'HST (Hubble Space Telescope)',
    noradId: 20580,
    category: 'science',
    manufacturer: 'Lockheed Martin & Perkin-Elmer',
    launchSite: 'Kennedy Space Center LC-39B, Florida, USA',
    launchVehicle: 'Space Shuttle Discovery (STS-31)',
    launchDate: '1990-04-24',
    country: 'United States / ESA',
    countryCode: 'US',
    ageYears: 36,
    expectedLifetime: 'Exceeded baseline; scheduled to operate through 2030+',
    status: 'Active',
    goal: 'Premier optical, UV, and near-infrared space observatory. Revolutionized modern cosmology by determining the expansion rate of the Universe (Hubble constant), capturing ultra-deep fields, and probing exoplanetary atmospheres.',
    technicalSpecs: {
      hardwareOnboard: [
        '2.4-meter Ritchey-Chrétien primary mirror with hyperbolic optics',
        'Wide Field Camera 3 (WFC3)',
        'Cosmic Origins Spectrograph (COS)',
        'Advanced Camera for Surveys (ACS)',
        'Space Telescope Imaging Spectrograph (STIS)',
        'Fine Guidance Sensors (FGS) for milli-arcsecond pointing stability'
      ],
      hasPropulsion: false,
      propulsionType: 'None (Passive Momentum Control)',
      propulsionDetails: 'Has no chemical thrusters or thruster exhaust to eliminate optical mirror contamination. All attitude maneuvers are executed via 4 high-precision reaction wheels and magnetic torque bars interacting with Earth magnetic field.',
      dryMassKg: 11110,
      launchMassKg: 11110,
      powerSystem: 'Twin flexible silicon solar panels with 6 Nickel-Hydrogen battery modules',
      solarPowerWatts: 2800,
      communicationBands: ['S-band (via NASA TDRSS network)'],
      computersAndAvionics: 'Central DF-224 flight computer upgraded to radiation-shielded Intel 486 running at 25 MHz.'
    },
    tleLine1: '1 20580U 90037B   26057.45612345  .00001234  00000+0  34521-4 0  9998',
    tleLine2: '2 20580  28.4695  75.2341 0002874 140.2312 219.8765 15.08923412984512'
  },
  {
    id: 'james-webb',
    name: 'JWST (James Webb Space Telescope - L2 Tracker)',
    noradId: 50463,
    category: 'science',
    manufacturer: 'Northrop Grumman, Ball Aerospace, NASA, ESA, CSA',
    launchSite: 'Guiana Space Centre, Kourou ELA-3, French Guiana',
    launchVehicle: 'Ariane 5 ECA (VA256)',
    launchDate: '2021-12-25',
    country: 'International (NASA, ESA, CSA)',
    countryCode: 'UN',
    ageYears: 5,
    expectedLifetime: '10 years baseline; propellant reserve for 20+ years',
    status: 'Active',
    goal: 'Next-generation flagship infrared observatory situated at the Sun-Earth L2 Lagrange point (1.5 million km away). Observes the first stars and galaxies formed after the Big Bang, stellar nurseries, and atmospheric biosignatures of exoplanets.',
    technicalSpecs: {
      hardwareOnboard: [
        '6.5-meter folding primary mirror composed of 18 gold-coated beryllium hexagonal segments',
        '5-layer tennis-court-sized Kapton sunshield with vapor-deposited aluminum coating',
        'NIRCam (Near-Infrared Camera)',
        'NIRSpec (Near-Infrared Spectrograph with microshutter arrays)',
        'MIRI (Mid-Infrared Instrument with closed-cycle 7-Kelvin helium cryocooler)',
        'FGS/NIRISS guidance and imaging system'
      ],
      hasPropulsion: true,
      propulsionType: 'Hypergolic Bipropellant & Monopropellant (Hydrazine / N2O4)',
      propulsionDetails: 'Two SCAT thrusters for orbital insertion/station-keeping in L2 Lissajous halo orbit and 16 MRE-1 monopropellant thrusters for reaction wheel momentum desaturation.',
      dryMassKg: 6161,
      launchMassKg: 6500,
      powerSystem: 'Single articulated GaAs solar array generating continuous power at L2',
      solarPowerWatts: 2000,
      communicationBands: ['Ka-band (28 Mbps high-rate science downlink)', 'S-band'],
      computersAndAvionics: 'Radiation-hardened 68 GB solid-state recorder (SSR) and BAE RAD750 primary flight processor.'
    },
    tleLine1: '1 50463U 21130A   26057.12345678  .00000001  00000+0  00000-0 0  9991',
    tleLine2: '2 50463   0.1250 310.2345 0012000  45.1234 315.4321  1.00273791 18504'
  },
  {
    id: 'landsat-9',
    name: 'Landsat 9',
    noradId: 49260,
    category: 'earth',
    manufacturer: 'Northrop Grumman Space Systems',
    launchSite: 'Vandenberg Space Force Base SLC-3E, California, USA',
    launchVehicle: 'Atlas V 401',
    launchDate: '2021-09-27',
    country: 'United States (NASA / USGS)',
    countryCode: 'US',
    ageYears: 5,
    expectedLifetime: '5 years design life; expendables for 10+ years',
    status: 'Active',
    goal: 'Continuous Earth observation providing calibrated multispectral imagery of global land surfaces, deforestation dynamics, agricultural health, glacial retreat, and freshwater reservoirs at 15 to 30 meter resolution.',
    technicalSpecs: {
      hardwareOnboard: [
        'Operational Land Imager 2 (OLI-2) with 9 visible and shortwave infrared bands',
        'Thermal Infrared Sensor 2 (TIRS-2) with dual-channel thermal infrared detection',
        '14-bit radiometric quantization with high signal-to-noise ratio',
        '384 Mbps direct X-band imagery data transmitter'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4)',
      propulsionDetails: 'Central hydrazine propellant tank feeding eight 1 N and 22 N thrusters for sun-synchronous inclination maintenance and collision avoidance maneuvers.',
      dryMassKg: 2713,
      launchMassKg: 2713,
      powerSystem: 'Single articulated 4-panel GaAs solar array',
      solarPowerWatts: 1550,
      communicationBands: ['X-band (science imagery downlink)', 'S-band (TT&C telemetry)'],
      computersAndAvionics: 'BAE RAD750 single-board radiation-hardened computer with high-density solid-state mass memory.'
    },
    tleLine1: '1 49260U 21088A   26057.78912345  .00000215  00000+0  67890-4 0  9997',
    tleLine2: '2 49260  98.2145  45.1234 0001245  85.4321 274.6789 14.57123456245678'
  },
  {
    id: 'sentinel-2a',
    name: 'Sentinel-2A (Copernicus)',
    noradId: 40697,
    category: 'earth',
    manufacturer: 'Airbus Defence and Space (ESA)',
    launchSite: 'Guiana Space Centre, Kourou ELS, French Guiana',
    launchVehicle: 'Vega (VV05)',
    launchDate: '2015-06-23',
    country: 'European Union / ESA',
    countryCode: 'EU',
    ageYears: 11,
    expectedLifetime: '7.25 years design life; in extended operational phase',
    status: 'Active',
    goal: 'Part of the EU Copernicus flagship constellation delivering high-resolution multispectral optical imagery for terrestrial environment monitoring, precision farming, disaster mapping, and coastal zone tracking.',
    technicalSpecs: {
      hardwareOnboard: [
        'Multispectral Instrument (MSI) with 13 spectral bands (VNIR to SWIR)',
        '290 km ground swath width',
        'EDRS SpaceDataHighway laser optical communications terminal (1.8 Gbps via GEO satellites)',
        'Dual-frequency GNSS receiver for high-precision autonomous orbit determination'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4)',
      propulsionDetails: '123 kg onboard hydrazine tank feeding eight 1 N thrusters for sun-synchronous orbit maintenance and eventual end-of-life deorbit.',
      dryMassKg: 1040,
      launchMassKg: 1140,
      powerSystem: 'Articulated Gallium Arsenide solar array',
      solarPowerWatts: 2300,
      communicationBands: ['X-band (560 Mbps payload downlink)', 'S-band', 'Laser Optical (EDRS)'],
      computersAndAvionics: 'Dual ERC32 and LEON3 fault-tolerant processors networked over redundant SpaceWire buses.'
    },
    tleLine1: '1 40697U 15028A   26057.65432109  .00000142  00000+0  45678-4 0  9994',
    tleLine2: '2 40697  98.5721 135.6789 0001150 110.2345 249.8765 14.30823456567890'
  },
  {
    id: 'starlink-30120',
    name: 'Starlink v2-Mini (30120)',
    noradId: 58540,
    category: 'communications',
    manufacturer: 'SpaceX',
    launchSite: 'Cape Canaveral Space Force Station SLC-40, Florida, USA',
    launchVehicle: 'Falcon 9 Block 5',
    launchDate: '2023-11-20',
    country: 'United States',
    countryCode: 'US',
    ageYears: 3,
    expectedLifetime: '5 years (autonomous destructive atmospheric reentry at end-of-life)',
    status: 'Active',
    goal: 'Providing high-speed, low-latency broadband internet globally via a dense constellation in Low Earth Orbit (LEO).',
    technicalSpecs: {
      hardwareOnboard: [
        'Next-generation phased array antennas with electronic digital beamforming',
        'Optical inter-satellite laser crosslinks (ISL) for high-bandwidth space routing',
        'Dual autonomous star trackers for precision celestial attitude referencing',
        'Autonomous orbital collision avoidance system integrated with NORAD catalog feeds'
      ],
      hasPropulsion: true,
      propulsionType: 'Argon-fueled Hall-Effect Ion Thruster',
      propulsionDetails: 'First commercial mass deployment of Argon gas propellant in space, achieving 2.4x higher specific impulse than krypton at substantially lower cost.',
      dryMassKg: 750,
      launchMassKg: 800,
      powerSystem: 'Dual deployable high-efficiency solar arrays',
      solarPowerWatts: 4500,
      communicationBands: ['Ku-band', 'Ka-band', 'E-band (feeder links)', 'Optical Laser'],
      computersAndAvionics: 'Triple-redundant multicore Linux flight computing nodes with onboard autonomous collision avoidance algorithms.'
    },
    tleLine1: '1 58540U 23180A   26057.51234567  .00000345  00000+0  21098-3 0  9993',
    tleLine2: '2 58540  43.0012 210.4567 0001560  75.4321 284.6789 15.02123456123456'
  },
  {
    id: 'gps-iif-12',
    name: 'GPS IIF-12 (USA-266 / NAVSTAR 75)',
    noradId: 41328,
    category: 'navigation',
    manufacturer: 'Boeing Defense, Space & Security',
    launchSite: 'Cape Canaveral Space Force Station SLC-41, Florida, USA',
    launchVehicle: 'Atlas V 401',
    launchDate: '2016-02-05',
    country: 'United States (U.S. Space Force)',
    countryCode: 'US',
    ageYears: 10,
    expectedLifetime: '12 years design life; consumables for 15+ years',
    status: 'Active',
    goal: 'Supplying military and civil global positioning, navigation, and timing (PNT) signals with sub-meter accuracy and critical synchronization for worldwide cellular and financial networks.',
    technicalSpecs: {
      hardwareOnboard: [
        'Space-grade Rubidium atomic frequency standard (< 1 sec drift in 300,000 years)',
        'Passive Hydrogen Maser backup and Cesium atomic clocks',
        'L5 safety-of-life dedicated aviation civil navigation signal generator',
        'Nuclear Detonation Detection System (NDS) payload'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4) with Helium pressurant',
      propulsionDetails: '16 RCS thrusters (0.9 N to 22 N) for orbit phasing in 12-hour semi-synchronous MEO and final graveyard orbit boost.',
      dryMassKg: 1450,
      launchMassKg: 1630,
      powerSystem: 'Dual GaInP/GaAs/Ge triple-junction solar panels',
      solarPowerWatts: 2400,
      communicationBands: ['L1 (1575.42 MHz)', 'L2 (1227.60 MHz)', 'L5 (1176.45 MHz)', 'S-band (TT&C)'],
      computersAndAvionics: 'Radiation-hardened RAD6000 32-bit RISC flight computer clocked at 33 MHz with anti-jam EW firmware.'
    },
    tleLine1: '1 41328U 16007A   26057.23456789  .00000012  00000+0  00000-0 0  9990',
    tleLine2: '2 41328  55.1234 320.6789 0054321 210.1234 149.8765  2.00567891 74210'
  },
  {
    id: 'galileo-26',
    name: 'Galileo 26 (GSAT0218)',
    noradId: 43567,
    category: 'navigation',
    manufacturer: 'OHB System AG & SSTL',
    launchSite: 'Guiana Space Centre, Kourou ELA-3, French Guiana',
    launchVehicle: 'Ariane 5 ES (VA244)',
    launchDate: '2018-07-25',
    country: 'European Union / ESA',
    countryCode: 'EU',
    ageYears: 8,
    expectedLifetime: '12 years design life',
    status: 'Active',
    goal: 'European global navigation satellite system providing high-precision civil geolocation, Open Service Navigation Message Authentication (OSNMA), and search-and-rescue return link services.',
    technicalSpecs: {
      hardwareOnboard: [
        'Passive Hydrogen Maser (PHM) - highest stability atomic clock in space (< 1s error in 3 million years)',
        'Rubidium Atomic Frequency Standard (RAFS) secondary reference',
        'L-band navigation phased antenna array',
        'Cospas-Sarsat Search and Rescue (SAR) transponder with return link beacon'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4)',
      propulsionDetails: 'Eight 1 N reaction control thrusters for fine station-keeping in 23,222 km MEO orbit.',
      dryMassKg: 640,
      launchMassKg: 733,
      powerSystem: 'Triple-junction GaInP/GaAs/Ge solar array wings',
      solarPowerWatts: 1900,
      communicationBands: ['E1 (1575.42 MHz)', 'E5a/b (1176.45/1207.14 MHz)', 'E6 (1278.75 MHz)', 'C-band'],
      computersAndAvionics: 'LEON3 fault-tolerant microprocessor designed for the rigorous high-radiation MEO environment.'
    },
    tleLine1: '1 43567U 18060D   26057.34567890  .00000008  00000+0  00000-0 0  9992',
    tleLine2: '2 43567  56.0234 195.4321 0002134 185.3421 174.6543  1.70891234 52109'
  },
  {
    id: 'terra-eos',
    name: 'Terra (EOS AM-1)',
    noradId: 25994,
    category: 'earth',
    manufacturer: 'Lockheed Martin Space Systems',
    launchSite: 'Vandenberg Space Force Base SLC-3W, California, USA',
    launchVehicle: 'Atlas IIAS',
    launchDate: '1999-12-18',
    country: 'United States (NASA / Japan / Canada)',
    countryCode: 'US',
    ageYears: 27,
    expectedLifetime: '6 years design; continuously operating for 26+ years',
    status: 'Active',
    goal: 'Flagship NASA Earth Observing System (EOS) platform exploring the connections between climate change, wildfires, atmospheric pollution, land cover dynamics, and global radiation balance.',
    technicalSpecs: {
      hardwareOnboard: [
        'MODIS (Moderate Resolution Imaging Spectroradiometer, 36 spectral bands)',
        'ASTER (Advanced Spaceborne Thermal Emission and Reflection Radiometer)',
        'CERES (Clouds and the Earth Radiant Energy System)',
        'MISR (Multi-angle Imaging SpectroRadiometer)',
        'MOPITT (Measurements of Pollution in the Troposphere)'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4)',
      propulsionDetails: 'Central propellant tank with blow-down RCS thrusters maintaining 10:30 AM sun-synchronous crossing.',
      dryMassKg: 4864,
      launchMassKg: 5190,
      powerSystem: 'Single 9-meter silicon/GaAs solar panel',
      solarPowerWatts: 2530,
      communicationBands: ['X-band (direct broadcast science data)', 'S-band'],
      computersAndAvionics: 'Rad-hardened mission processor with 140 Gbit solid-state recorder memory.'
    },
    tleLine1: '1 25994U 99068A   26057.41234567  .00000189  00000+0  54321-4 0  9995',
    tleLine2: '2 25994  98.1987 280.1234 0001456 120.4567 239.6543 14.59876543398761'
  },
  {
    id: 'goes-16',
    name: 'GOES-16 (GOES-East Weather Satellite)',
    noradId: 41866,
    category: 'weather',
    manufacturer: 'Lockheed Martin Space Systems',
    launchSite: 'Cape Canaveral Space Force Station SLC-41, Florida, USA',
    launchVehicle: 'Atlas V 541',
    launchDate: '2016-11-19',
    country: 'United States (NOAA / NASA)',
    countryCode: 'US',
    ageYears: 10,
    expectedLifetime: '15 years (10 years active + 5 years on-orbit storage)',
    status: 'Active',
    goal: 'Advanced geostationary meteorological satellite in GOES-East slot (75.2° W) at 35,786 km altitude. Tracks hurricanes, severe convective storms, real-time lightning strikes, and solar space weather events.',
    technicalSpecs: {
      hardwareOnboard: [
        'Advanced Baseline Imager (ABI, 16 spectral channels from visible to infrared)',
        'Geostationary Lightning Mapper (GLM, continuous total lightning sensor)',
        'Solar Ultraviolet Imager (SUVI)',
        'Extreme Ultraviolet and X-ray Irradiance Sensors (EXIS)',
        'High-sensitivity Space Weather Magnetometer'
      ],
      hasPropulsion: true,
      propulsionType: 'Hypergolic Bipropellant (MMH / N2O4)',
      propulsionDetails: 'Leros 1c apogee kick motor for GEO orbital insertion and station-keeping thrusters maintaining east-west and north-south orbital slot.',
      dryMassKg: 2857,
      launchMassKg: 5192,
      powerSystem: 'Single articulated 5-panel solar array generating 4000 W',
      solarPowerWatts: 4000,
      communicationBands: ['L-band (GRB/HRIT weather broadcast)', 'X-band', 'S-band'],
      computersAndAvionics: 'Ultra-low-latency SpaceWire network broadcasting full-disk Earth imagery scans every 10 minutes.'
    },
    tleLine1: '1 41866U 16071A   26057.11223344  .00000005  00000+0  00000-0 0  9999',
    tleLine2: '2 41866   0.0521 284.8765 0001890 340.1234  19.8765  1.00273791 34125'
  },
  {
    id: 'chandra',
    name: 'Chandra X-ray Observatory',
    noradId: 25867,
    category: 'science',
    manufacturer: 'Northrop Grumman (TRW) / NASA',
    launchSite: 'Kennedy Space Center LC-39B, Florida, USA',
    launchVehicle: 'Space Shuttle Columbia (STS-93)',
    launchDate: '1999-07-23',
    country: 'United States (NASA)',
    countryCode: 'US',
    ageYears: 27,
    expectedLifetime: '5 years baseline; continuously observing for 26+ years',
    status: 'Active',
    goal: 'High-resolution space X-ray telescope investigating supermassive black holes, supernova remnants, dark matter in galactic clusters, and relativistic cosmic plasma jets.',
    technicalSpecs: {
      hardwareOnboard: [
        'Nested high-resolution Wolter-I grazing-incidence mirrors coated in iridium',
        'Advanced CCD Imaging Spectrometer (ACIS)',
        'High Resolution Camera (HRC with microchannel plates)',
        'High Energy Transmission Grating Spectrometer (HETG)',
        'Low Energy Transmission Grating Spectrometer (LETG)'
      ],
      hasPropulsion: true,
      propulsionType: 'Liquid Bipropellant and Monopropellant',
      propulsionDetails: 'Inertial Upper Stage (IUS) transfer engines achieving an extreme elliptical orbit (133,000 km apogee) well above the Van Allen radiation belts.',
      dryMassKg: 4790,
      launchMassKg: 5865,
      powerSystem: 'Twin solar panels with 3 NiH2 battery packs',
      solarPowerWatts: 2350,
      communicationBands: ['S-band (via NASA Deep Space Network)'],
      computersAndAvionics: 'Redundant 16-bit militarized SCP-050 computers with reprogrammable EEPROM memory.'
    },
    tleLine1: '1 25867U 99040B   26057.19876543  .00000021  00000+0  00000-0 0  9993',
    tleLine2: '2 25867  26.4321 165.7890 6845123 270.4321  89.5432  0.37891234 38401'
  },
  {
    id: 'oneweb-0125',
    name: 'OneWeb-0125',
    noradId: 45145,
    category: 'communications',
    manufacturer: 'Airbus OneWeb Satellites',
    launchSite: 'Baikonur Cosmodrome, Kazakhstan',
    launchVehicle: 'Soyuz-2.1b / Fregat',
    launchDate: '2020-02-06',
    country: 'United Kingdom / Eutelsat',
    countryCode: 'GB',
    ageYears: 6,
    expectedLifetime: '7 to 10 years',
    status: 'Active',
    goal: 'Low Earth Orbit (1,200 km) polar constellation offering enterprise, maritime, aviation, and government broadband connectivity with global resilience.',
    technicalSpecs: {
      hardwareOnboard: [
        'User Ku-band steerable multi-beam antennas',
        'Gateway Ka-band high-throughput teleport antennas',
        'Autonomous star-tracker guidance system',
        'Passive grapple fixture for orbital debris mitigation and future active removal'
      ],
      hasPropulsion: true,
      propulsionType: 'Hall-Effect Plasmonic Xenon Thruster (SPT-50M)',
      propulsionDetails: 'Electric propulsion for initial orbit raising from injection altitude and active deorbit at end of life.',
      dryMassKg: 147,
      launchMassKg: 152,
      powerSystem: 'Fixed lateral GaAs solar arrays',
      solarPowerWatts: 850,
      communicationBands: ['Ku-band', 'Ka-band'],
      computersAndAvionics: 'Integrated COTS architecture with radiation-tolerant ARM processor and CAN bus.'
    },
    tleLine1: '1 45145U 20008F   26057.43219876  .00000034  00000+0  12345-4 0  9996',
    tleLine2: '2 45145  87.4123 310.4567 0001876 250.1234 109.8765 13.12345678298765'
  },
  {
    id: 'meteosat-11',
    name: 'Meteosat-11 (MSG-4)',
    noradId: 40732,
    category: 'weather',
    manufacturer: 'Thales Alenia Space / ESA / EUMETSAT',
    launchSite: 'Guiana Space Centre, Kourou ELA-3, French Guiana',
    launchVehicle: 'Ariane 5 ECA (VA224)',
    launchDate: '2015-07-15',
    country: 'European Union / EUMETSAT',
    countryCode: 'EU',
    ageYears: 11,
    expectedLifetime: '7 years baseline (operating continuously in prime GEO slot)',
    status: 'Active',
    goal: 'Europe primary geostationary meteorological observatory positioned at 0.0° longitude at 35,786 km altitude. Scans Europe, Africa, and the Atlantic Ocean every 15 minutes for severe storm tracking, cyclone monitoring, and numerical weather prediction.',
    technicalSpecs: {
      hardwareOnboard: [
        'SEVIRI (Spinning Enhanced Visible and Infra-Red Imager, 12 spectral channels)',
        'GERB-4 (Geostationary Earth Radiation Budget instrument for global climate modeling)',
        'MCP (Mission Communication Payload in S, L, and UHF bands)',
        'Dedicated Cospas-Sarsat search and rescue transponder'
      ],
      hasPropulsion: true,
      propulsionType: 'Liquid Bipropellant (MMH / MON-1)',
      propulsionDetails: '400 N liquid apogee engine and two redundant sets of reaction control thrusters for GEO slot maintenance and spin-stabilization at 100 rpm.',
      dryMassKg: 947,
      launchMassKg: 2043,
      powerSystem: 'Cylindrical drum solar array (Si solar cells) generating 740 W continuous',
      solarPowerWatts: 740,
      communicationBands: ['L-band (raw and processed HRIT/LRIT imagery)', 'S-band', 'UHF'],
      computersAndAvionics: 'Redundant fault-tolerant avionics architecture designed for 10+ year longevity in the intense GEO radiation environment.'
    },
    tleLine1: '1 40732U 15034A   26057.10000000  .00000005  00000+0  00000-0 0  9991',
    tleLine2: '2 40732   1.4500  45.1200 0001500 280.1200  79.8800  1.00273791 42100'
  },
  {
    id: 'ses-17',
    name: 'SES-17 (High-Throughput GEO)',
    noradId: 49332,
    category: 'communications',
    manufacturer: 'Thales Alenia Space (Spacebus NEO 200 platform)',
    launchSite: 'Guiana Space Centre, Kourou ELA-3, French Guiana',
    launchVehicle: 'Ariane 5 ECA (VA255)',
    launchDate: '2021-10-24',
    country: 'Luxembourg (SES)',
    countryCode: 'LU',
    ageYears: 5,
    expectedLifetime: '15+ years (all-electric propulsion design for 20+ years)',
    status: 'Active',
    goal: 'Ultra-high throughput geostationary telecommunications satellite stationed at 67.1° W (35,786 km). Delivers high-speed internet to commercial airlines, maritime vessels, and governmental enterprise across the Americas, the Caribbean, and Atlantic flight corridors.',
    technicalSpecs: {
      hardwareOnboard: [
        '5th-generation Digital Transparent Processor (DTP-5) with 200 GHz channelized bandwidth',
        '200 Ka-band spot beams with real-time dynamic traffic allocation',
        'Active thermal deployable radiators',
        'Advanced optical star sensors and autonomous station-keeping software'
      ],
      hasPropulsion: true,
      propulsionType: 'All-Electric High-Efficiency Hall Thruster (PPS-5000 Xenon)',
      propulsionDetails: 'Full electric propulsion for both GTO-to-GEO orbit raising and lifelong precision orbital slot station-keeping, saving thousands of kilograms of launch mass.',
      dryMassKg: 3800,
      launchMassKg: 6411,
      powerSystem: 'Two giant articulated flexible solar wings delivering 28 kW at end of life',
      solarPowerWatts: 28000,
      communicationBands: ['Ka-band (200 spot beams)', 'Ku-band (gateway interconnect)'],
      computersAndAvionics: 'Rad-hardened LEON architecture supporting autonomous in-orbit beam routing and dynamic frequency hopping.'
    },
    tleLine1: '1 49332U 21095A   26057.10234500  .00000012  00000+0  00000-0 0  9993',
    tleLine2: '2 49332   0.0450 292.8000 0002100  35.4000 324.6000  1.00273791 16120'
  },
  {
    id: 'inmarsat-6-f1',
    name: 'Inmarsat-6 F1 (GX6A)',
    noradId: 50257,
    category: 'communications',
    manufacturer: 'Airbus Defence and Space (Eurostar E3000EOR bus)',
    launchSite: 'Tanegashima Space Center, Japan',
    launchVehicle: 'H-IIA 204',
    launchDate: '2021-12-22',
    country: 'United Kingdom / Viasat',
    countryCode: 'GB',
    ageYears: 5,
    expectedLifetime: '15+ years',
    status: 'Active',
    goal: 'World largest commercial hybrid telecommunications satellite in Geostationary Orbit (35,786 km). Operates dual payloads: an advanced L-band ELERA payload for maritime distress (GMDSS) and aviation safety, alongside high-capacity Ka-band Global Xpress steerable spot beams.',
    technicalSpecs: {
      hardwareOnboard: [
        '9-meter deployable mesh L-band reflector antenna',
        'Next-generation digital channelizer processor with agile beam forming',
        'Nine steerable Ka-band spot antennas for concentrated broadband demand',
        'High-rate inter-satellite telemetry and crosslink tracking'
      ],
      hasPropulsion: true,
      propulsionType: 'Electric Propulsion (SITAEL Fakel SPT-100 & PPS-1350 Hall thrusters)',
      propulsionDetails: 'Electric propulsion system utilizing compressed Xenon propellant for all orbit-raising and 15-year north-south/east-west station keeping.',
      dryMassKg: 3200,
      launchMassKg: 5470,
      powerSystem: 'Two 47-meter solar array wings generating over 20 kW',
      solarPowerWatts: 20000,
      communicationBands: ['L-band (safety-of-life maritime/aero)', 'Ka-band (Global Xpress)'],
      computersAndAvionics: 'Triple-modular redundant flight processing running certified ESA On-Board Software Standards (OBS).'
    },
    tleLine1: '1 50257U 21128A   26057.09876543  .00000008  00000+0  00000-0 0  9997',
    tleLine2: '2 50257   0.0820 120.4500 0001800  85.2000 274.8000  1.00273791 15400'
  },
  {
    id: 'glonass-k1',
    name: 'GLONASS-K1 (Cosmos 2545)',
    noradId: 45358,
    category: 'navigation',
    manufacturer: 'ISS Reshetnev (Information Satellite Systems)',
    launchSite: 'Plesetsk Cosmodrome Site 43/4, Russia',
    launchVehicle: 'Soyuz-2.1b / Fregat-M',
    launchDate: '2020-03-16',
    country: 'Russia (Roscosmos)',
    countryCode: 'RU',
    ageYears: 6,
    expectedLifetime: '10 years design lifetime',
    status: 'Active',
    goal: 'Third-generation Russian navigation spacecraft in Medium Earth Orbit (MEO) at 19,100 km altitude (orbital period 11 hours 15 minutes, inclination 64.8°). Provides unencrypted civil and high-precision GLONASS positioning signals globally.',
    technicalSpecs: {
      hardwareOnboard: [
        'Passive Hydrogen Maser and high-precision Rubidium atomic clocks',
        'CDMA L3 civil navigation signal generator (first GLONASS satellite family with CDMA alongside legacy FDMA)',
        'Cospas-Sarsat international search and rescue transponder payload',
        'Laser retro-reflector array for sub-centimeter satellite laser ranging (SLR)'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine Thrusters',
      propulsionDetails: 'Hydrazine propulsion subsystem with high-reliability pulse valves maintaining strict triangular constellation planes.',
      dryMassKg: 935,
      launchMassKg: 974,
      powerSystem: 'Unpressurized spacecraft bus with high-efficiency GaAs solar arrays',
      solarPowerWatts: 1600,
      communicationBands: ['L1 (1602 MHz)', 'L2 (1246 MHz)', 'L3 CDMA (1202.025 MHz)', 'C-band'],
      computersAndAvionics: 'Russian domestic rad-hardened Komdiv-32/64 RISC architecture with triple-redundant watchdog circuitry.'
    },
    tleLine1: '1 45358U 20018A   26057.31200000  .00000015  00000+0  00000-0 0  9995',
    tleLine2: '2 45358  64.8100 240.1200 0012000 145.2000 214.8000  2.13100000 48100'
  },
  {
    id: 'beidou-3-m1',
    name: 'BeiDou-3 M1 (Compass-M1)',
    noradId: 43001,
    category: 'navigation',
    manufacturer: 'CAST (China Academy of Space Technology)',
    launchSite: 'Xichang Satellite Launch Center, China',
    launchVehicle: 'Long March 3B / Yuanzheng-1',
    launchDate: '2017-11-05',
    country: 'China (CNSA)',
    countryCode: 'CN',
    ageYears: 9,
    expectedLifetime: '12 years design lifetime',
    status: 'Active',
    goal: 'Chinese BeiDou-3 global navigation constellation satellite in Medium Earth Orbit (MEO) at 21,500 km altitude (55° inclination). Provides sub-meter positioning, velocity determination, precise timing, and inter-satellite crosslinks.',
    technicalSpecs: {
      hardwareOnboard: [
        'High-stability Rubidium atomic clock and active Hydrogen Maser reference',
        'Ka-band inter-satellite links (ISL) enabling autonomous constellation navigation without continuous ground contact',
        'Global search and rescue (SAR) distress beacon receiver',
        'B1C, B2a, and B2b civil aviation positioning signal generators'
      ],
      hasPropulsion: true,
      propulsionType: 'Monopropellant Hydrazine (N2H4)',
      propulsionDetails: 'Eight pulsed hydrazine RCS thrusters for precise semi-synchronous orbital slot phasing.',
      dryMassKg: 1014,
      launchMassKg: 1014,
      powerSystem: 'Dual articulated GaAs solar panel wings',
      solarPowerWatts: 2200,
      communicationBands: ['B1 (1575.42 MHz)', 'B2 (1176.45 MHz)', 'B3 (1268.52 MHz)', 'Ka-band (ISL)'],
      computersAndAvionics: 'Rad-hardened dual-core flight computers networked via MIL-STD-1553B and SpaceWire.'
    },
    tleLine1: '1 43001U 17069A   26057.28900000  .00000010  00000+0  00000-0 0  9994',
    tleLine2: '2 43001  55.2300 110.4500 0021000  95.1000 264.9000  1.86230000 58200'
  },
  {
    id: 'o3b-mpower-1',
    name: 'O3b mPOWER 1',
    noradId: 54753,
    category: 'communications',
    manufacturer: 'Boeing Satellite Systems (Boeing 702X platform)',
    launchSite: 'Cape Canaveral Space Force Station SLC-40, Florida, USA',
    launchVehicle: 'Falcon 9 Block 5',
    launchDate: '2022-12-16',
    country: 'Luxembourg (SES)',
    countryCode: 'LU',
    ageYears: 4,
    expectedLifetime: '12+ years',
    status: 'Active',
    goal: 'Second-generation non-geostationary medium Earth orbit (MEO) broadband constellation located at 8,062 km equatorial altitude. Delivers multi-gigabit low-latency connectivity for telecom operators, cruise fleets, government, and remote mining operations.',
    technicalSpecs: {
      hardwareOnboard: [
        'Over 5,000 electronically steerable Ka-band phased array beams per satellite',
        'Dynamic beam-steering and bandwidth assignment algorithms',
        'Boeing 702X all-digital software-defined payload architecture',
        'Autonomous orbital health monitoring and high-throughput feeder links'
      ],
      hasPropulsion: true,
      propulsionType: 'All-Electric High-Efficiency Ion Propulsion (XIPS)',
      propulsionDetails: 'Xenon Ion Propulsion System (XIPS) providing highly efficient station-keeping in 8,062 km equatorial orbit.',
      dryMassKg: 1700,
      launchMassKg: 2100,
      powerSystem: 'Dual high-power ultra-triple junction GaAs solar wings',
      solarPowerWatts: 7500,
      communicationBands: ['Ka-band (steerable user beams & feeder links)'],
      computersAndAvionics: 'High-speed distributed avionics architecture with rad-tolerant multi-core processors.'
    },
    tleLine1: '1 54753U 22169A   26057.45000000  .00000020  00000+0  00000-0 0  9998',
    tleLine2: '2 54753   0.0200 180.2000 0003000 210.4000 149.6000  5.02100000 16800'
  },
  {
    id: 'molniya-1-93',
    name: 'Molniya-1-93 (HEO Constellation)',
    noradId: 28163,
    category: 'communications',
    manufacturer: 'NPO Prikladnoi Mekhaniki',
    launchSite: 'Plesetsk Cosmodrome, Russia',
    launchVehicle: 'Molniya-M (8K78M)',
    launchDate: '2004-02-18',
    country: 'Russia',
    countryCode: 'RU',
    ageYears: 22,
    expectedLifetime: '5 years design (demonstrated long-term survival in high-radiation Van Allen crossing)',
    status: 'Operational',
    goal: 'Iconic Russian spacecraft in a Highly Elliptical Orbit (HEO / Molniya orbit: 500 km perigee, 39,900 km apogee, 63.4° critical inclination). Dwells for over 8 hours near apogee high above the northern hemisphere to provide uninterrupted polar and Arctic communications where equatorial GEO satellites are below the horizon.',
    technicalSpecs: {
      hardwareOnboard: [
        'High-power parabolic tracking antennas automatically locking onto Russian northern relay stations',
        'Three 40 W transponders in decimeter and centimeter bands',
        'Sun-tracking electro-optical orientation sensors',
        'Thick radiation shielding protecting avionics through repeated daily Van Allen belt passages'
      ],
      hasPropulsion: true,
      propulsionType: 'KDU-414 Liquid Bipropellant Engine',
      propulsionDetails: 'Bipropellant liquid propulsion engine with 160 kg of fuel used for semi-major axis corrections and apogee argument maintenance at critical 63.4° inclination.',
      dryMassKg: 1500,
      launchMassKg: 1660,
      powerSystem: 'Six folding paddle-type solar wings delivering 1000 W continuous',
      solarPowerWatts: 1000,
      communicationBands: ['UHF', 'SHF', 'C-band'],
      computersAndAvionics: 'Heavy-duty rad-hardened analog and digital command subsystem.'
    },
    tleLine1: '1 28163U 04005A   26057.21000000  .00000045  00000+0  00000-0 0  9996',
    tleLine2: '2 28163  62.8200  85.4000 7012000 280.1000  79.9000  2.00600000 16200'
  },
  {
    id: 'envisat',
    name: 'Envisat (ESA Debris Watchlist)',
    noradId: 27370,
    category: 'earth',
    manufacturer: 'Airbus Defence and Space / ESA',
    launchSite: 'Guiana Space Centre, Kourou ELA-3, French Guiana',
    launchVehicle: 'Ariane 5G (V145)',
    launchDate: '2002-03-01',
    country: 'European Space Agency (ESA)',
    countryCode: 'EU',
    ageYears: 24,
    expectedLifetime: '5 years baseline (unexpected communication loss in April 2012)',
    status: 'Decommissioned',
    goal: 'Formerly ESA flagship 8.2-ton environmental remote sensing satellite. Since sudden telemetry loss in 2012, it has become one of the single largest and most dangerous derelict space debris hazards in Low Earth Orbit (770 km altitude), failing ESA 5-year and IADC 25-year post-mission disposal requirements. Primary candidate for active robotic debris capture (ClearSpace-1 / ADR).',
    technicalSpecs: {
      hardwareOnboard: [
        'ASAR (Advanced Synthetic Aperture Radar, C-band)',
        'MERIS (Medium Resolution Imaging Spectrometer)',
        'AATSR (Advanced Along-Track Scanning Radiometer)',
        'GOMOS, MIPAS, and SCIAMACHY atmospheric chemistry spectrometers',
        'RA-2 Dual-Frequency Radar Altimeter'
      ],
      hasPropulsion: false,
      propulsionType: 'None (Hydrazine thrusters frozen/unpowered)',
      propulsionDetails: 'Lost power and attitude control on April 8, 2012. Thrusters are completely inactive and cannot perform collision avoidance or deorbit burns.',
      dryMassKg: 7883,
      launchMassKg: 8211,
      powerSystem: 'Single 14-meter solar array wing (no longer tracking)',
      solarPowerWatts: 0,
      communicationBands: ['Defunct (No downlink/uplink)'],
      computersAndAvionics: 'Unresponsive primary and backup onboard computers (ERC32 processor architecture).'
    },
    tleLine1: '1 27370U 02009A   26057.45678901  .00000085  00000+0  34120-4 0  9992',
    tleLine2: '2 27370  98.5432 120.4567 0001890  65.4321 294.6789 14.37890123125678'
  },
  {
    id: 'vanguard-1',
    name: 'Vanguard 1 (Oldest Orbiting Debris)',
    noradId: 5,
    category: 'science',
    manufacturer: 'U.S. Naval Research Laboratory (NRL)',
    launchSite: 'Cape Canaveral LC-18A, Florida, USA',
    launchVehicle: 'Vanguard Rocket (TV-4)',
    launchDate: '1958-03-17',
    country: 'United States',
    countryCode: 'US',
    ageYears: 68,
    expectedLifetime: 'Originally estimated at 2,000 years; updated to ~240+ years',
    status: 'Decommissioned',
    goal: 'Second satellite launched by the United States and the oldest human-made object still orbiting the Earth. Provided early proof of the Earth pear-shape geoid. Communications ceased in May 1964; now serves as a historic derelict debris tracking target traversing altitudes between 650 km and 3,840 km.',
    technicalSpecs: {
      hardwareOnboard: [
        '1.47 kg polished 16.5 cm aluminum sphere',
        'Dual 10 mW mercury battery and silicon solar cell transmitters (silent since 1964)',
        'Six external spring-actuated 30 cm aerial antennas',
        'Two internal thermistors for thermal gradient telemetry'
      ],
      hasPropulsion: false,
      propulsionType: 'None (Passive ballistic satellite)',
      propulsionDetails: 'Unpowered 1958 spacecraft bus with zero propulsion or attitude control capability.',
      dryMassKg: 1.47,
      launchMassKg: 1.47,
      powerSystem: 'First satellite to utilize silicon photovoltaic cells (now inert)',
      solarPowerWatts: 0,
      communicationBands: ['Silent (historical 108.00 MHz beacon)'],
      computersAndAvionics: 'Discrete vacuum-tube and early transistorized analog telemetry beacon.'
    },
    tleLine1: '1 00005U 58002B   26057.12345678  .00000015  00000+0  12340-4 0  9998',
    tleLine2: '2 00005  34.2500 210.4500 1850000 145.2000 215.8000 10.84500000 48210'
  },
  {
    id: 'goes-8-graveyard',
    name: 'GOES-8 (GEO Graveyard Disposal)',
    noradId: 23051,
    category: 'weather',
    manufacturer: 'Space Systems/Loral (FS-1300 bus)',
    launchSite: 'Cape Canaveral SLC-36B, Florida, USA',
    launchVehicle: 'Atlas I',
    launchDate: '1994-04-13',
    country: 'United States (NOAA / NASA)',
    countryCode: 'US',
    ageYears: 32,
    expectedLifetime: 'Retired May 2004; compliant GEO graveyard disposal',
    status: 'Decommissioned',
    goal: 'Pioneering geostationary weather satellite (GOES-East). Following retirement in 2004, NOAA executed textbook IADC and ESA compliance maneuvers by firing residual propellant to raise the orbit +310 km above the active GEO belt into the super-synchronous Graveyard Orbit, followed by complete fuel venting and battery depletion (passivation).',
    technicalSpecs: {
      hardwareOnboard: [
        '5-channel multispectral Imager',
        '19-channel Sounder for atmospheric vertical moisture profiles',
        'Space Environment Monitor (SEM)',
        'Search and Rescue (SARSAT) transponder'
      ],
      hasPropulsion: true,
      propulsionType: 'Liquid Bipropellant (Monomethylhydrazine / Nitrogen Tetroxide)',
      propulsionDetails: 'Executed 9 orbital raise burns to achieve GEO +310 km disposal altitude, followed by complete propellant venting.',
      dryMassKg: 976,
      launchMassKg: 2105,
      powerSystem: 'Single articulated solar wing (batteries permanently disconnected)',
      solarPowerWatts: 0,
      communicationBands: ['Transmitters disabled for RF passivation'],
      computersAndAvionics: 'Space-qualified 8086 architecture powered down permanently during EOL passivation.'
    },
    tleLine1: '1 23051U 94022A   26057.08900000  .00000004  00000+0  00000-0 0  9990',
    tleLine2: '2 23051  14.2300 310.4500 0015000  45.6000 314.4000  0.98800000 32100'
  }
];

export const CATEGORY_LABELS: Record<SatelliteMetadata['category'], string> = {
  stations: 'Space Stations',
  science: 'Science & Telescopes',
  earth: 'Earth Observation',
  navigation: 'Navigation & GPS',
  communications: 'Communications',
  weather: 'Weather'
};

// Points are GREEN if active, as requested by user
export const SATELLITE_ACTIVE_GREEN = '#22c55e'; // Radar green
export const SATELLITE_INACTIVE_GRAY = '#64748b'; // Inactive slate gray

export const CATEGORY_COLORS: Record<SatelliteMetadata['category'], string> = {
  stations: SATELLITE_ACTIVE_GREEN,
  science: SATELLITE_ACTIVE_GREEN,
  earth: SATELLITE_ACTIVE_GREEN,
  navigation: SATELLITE_ACTIVE_GREEN,
  communications: SATELLITE_ACTIVE_GREEN,
  weather: SATELLITE_ACTIVE_GREEN
};
