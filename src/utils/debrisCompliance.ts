import type { SatelliteMetadata } from '../data/satellites';
import { getSatelliteOrbitRegime, type OrbitRegime } from './orbital';

export type DebrisComplianceLevel = 'Compliant' | 'Watchlist' | 'Non-Compliant';

export interface DebrisAssessment {
  complianceLevel: DebrisComplianceLevel;
  badgeLabel: string;
  badgeColor: 'emerald' | 'amber' | 'rose';
  ageYears: number;
  launchYear: number;
  orbitRegime: OrbitRegime;
  isActive: boolean;
  statusLabel: string;
  
  // ESA Zero Debris Charter & Policy (Zero Debris Approach for 2030)
  esaEvaluation: {
    status: 'Pass' | 'Warning' | 'Fail';
    ruleName: string;
    requirement: string;
    assessment: string;
  };

  // International / Federation Guidelines (IADC 25-yr / FCC 5-yr rule)
  federationEvaluation: {
    status: 'Pass' | 'Warning' | 'Fail';
    framework: string;
    requirement: string;
    assessment: string;
  };

  // Operational characteristics & mitigation
  collisionAvoidance: {
    capable: boolean;
    system: string;
    maneuverRating: 'High' | 'Moderate' | 'None (Ballistic)';
  };

  disposalPlan: {
    strategy: string;
    passivation: string;
    estimatedOrbitLifetime: string;
  };

  riskSummary: string;
}

/**
 * Calculates accurate orbital age in years from launch date or metadata
 */
export function getSatelliteAge(sat: SatelliteMetadata): { ageYears: number; launchYear: number } {
  const currentYear = new Date().getFullYear();
  let launchYear = 2000;
  if (sat.launchDate) {
    const parsedYear = parseInt(sat.launchDate.split('-')[0], 10);
    if (!isNaN(parsedYear) && parsedYear > 1950 && parsedYear <= currentYear) {
      launchYear = parsedYear;
    }
  } else if (sat.ageYears !== undefined) {
    launchYear = Math.max(1957, currentYear - sat.ageYears);
  }
  const ageYears = Math.max(0, currentYear - launchYear);
  return { ageYears, launchYear };
}

/**
 * Evaluates satellite against ESA Zero Debris Charter and International (IADC/FCC) regulations.
 */
export function assessDebrisCompliance(
  sat: SatelliteMetadata,
  altitudeKm?: number
): DebrisAssessment {
  const { ageYears, launchYear } = getSatelliteAge(sat);
  const orbitRegime = getSatelliteOrbitRegime(sat);
  const alt = altitudeKm ?? 500;
  const hasProp = sat.technicalSpecs?.hasPropulsion ?? false;
  const statusUpper = (sat.status || 'Active').toUpperCase();
  const isDecommissioned = statusUpper.includes('DECOMMISSION') || statusUpper.includes('DEFUNCT');
  const isActive = !isDecommissioned;

  // Specific high-profile satellite overrides
  const norad = sat.noradId;
  const nameUpper = sat.name.toUpperCase();

  // 1. Envisat (NORAD 27370) - High risk defunct ESA satellite
  if (norad === 27370 || nameUpper.includes('ENVISAT')) {
    return {
      complianceLevel: 'Non-Compliant',
      badgeLabel: 'Non-Compliant (High Debris Risk)',
      badgeColor: 'rose',
      ageYears,
      launchYear,
      orbitRegime: 'LEO',
      isActive: false,
      statusLabel: 'Defunct (Dead Spacecraft)',
      esaEvaluation: {
        status: 'Fail',
        ruleName: 'ESA Zero Debris Charter (< 5-Yr Post-Mission)',
        requirement: 'Must deorbit within 5 years post-mission in protected LEO zone.',
        assessment: 'NON-COMPLIANT: Lost telemetry in 2012 at 770 km. Estimated natural decay time is ~150 years. Major target for active debris removal (ClearSpace-1).'
      },
      federationEvaluation: {
        status: 'Fail',
        framework: 'IADC Space Debris Guidelines / FCC 5-Year Rule',
        requirement: 'Max 25-year (IADC) / 5-year (FCC) post-mission LEO orbital presence.',
        assessment: 'FAILED: 8.2-ton uncontrolled object orbiting in high-density LEO belt, generating ongoing conjunction warnings.'
      },
      collisionAvoidance: {
        capable: false,
        system: 'None (Communication and avionics ceased)',
        maneuverRating: 'None (Ballistic)'
      },
      disposalPlan: {
        strategy: 'No active deorbit possible; requires active robotic capture (ClearSpace-1 / ADR)',
        passivation: 'Unpassivated residual fuel and pressurized tanks present fragmentation risk',
        estimatedOrbitLifetime: '~150 years unassisted'
      },
      riskSummary: 'Ranked by ESA as one of the single highest debris risks in Earth orbit due to massive cross-section and 770 km altitude.'
    };
  }

  // 2. Vanguard 1 (NORAD 5) - Oldest object in orbit (1958)
  if (norad === 5 || nameUpper.includes('VANGUARD 1')) {
    return {
      complianceLevel: 'Non-Compliant',
      badgeLabel: 'Non-Compliant (Historical Debris)',
      badgeColor: 'rose',
      ageYears,
      launchYear: 1958,
      orbitRegime: 'MEO',
      isActive: false,
      statusLabel: 'Defunct (Historic Relic)',
      esaEvaluation: {
        status: 'Fail',
        ruleName: 'ESA Zero Debris Charter',
        requirement: 'Disposal required from protected orbits within specified timeline.',
        assessment: 'HISTORICAL EXCEPTION: Launched in 1958 before any space debris treaties existed. Non-functional since 1964.'
      },
      federationEvaluation: {
        status: 'Fail',
        framework: 'IADC / UN COPUOS Guidelines',
        requirement: 'Removal from protected orbital shells.',
        assessment: 'Will remain in orbit for approximately 240+ years due to high 3,840 km apogee.'
      },
      collisionAvoidance: {
        capable: false,
        system: 'None (Passive 1.4 kg aluminum sphere)',
        maneuverRating: 'None (Ballistic)'
      },
      disposalPlan: {
        strategy: 'None (Permanent space artifact)',
        passivation: 'Complete (Batteries expired 1964, no propellant)',
        estimatedOrbitLifetime: '240+ years'
      },
      riskSummary: 'Oldest human-made object in space. Stable orbit with low collision probability due to small 16 cm size.'
    };
  }

  // 3. GOES-8 (NORAD 23051) - Retired in GEO Graveyard Orbit
  if (norad === 23051 || nameUpper.includes('GOES-8') || nameUpper.includes('GRAVEYARD')) {
    return {
      complianceLevel: 'Compliant',
      badgeLabel: 'Compliant (Disposed in Graveyard Orbit)',
      badgeColor: 'emerald',
      ageYears,
      launchYear: 1994,
      orbitRegime: 'GEO',
      isActive: false,
      statusLabel: 'Decommissioned (Successfully Disposed)',
      esaEvaluation: {
        status: 'Pass',
        ruleName: 'ESA / IADC GEO Disposal Standard',
        requirement: 'Re-orbit at least 235 km + (1000 × Cr × A/m) above GEO (~300 km) and passivate.',
        assessment: 'COMPLIANT: Successfully boosted +310 km above GEO geostationary ring upon retirement in 2004.'
      },
      federationEvaluation: {
        status: 'Pass',
        framework: 'IADC Space Debris Guidelines (Section 5.3)',
        requirement: 'Vacate GEO protected ring within 3 months of end of mission.',
        assessment: 'COMPLIANT: Fully cleared geostationary operational slot.'
      },
      collisionAvoidance: {
        capable: false,
        system: 'Decommissioned after orbital boost',
        maneuverRating: 'None (Ballistic)'
      },
      disposalPlan: {
        strategy: 'Super-synchronous graveyard orbit (GEO +310 km)',
        passivation: 'Completed: Residual propellant vented and batteries discharged',
        estimatedOrbitLifetime: 'Indefinite (> 1,000,000 years in disposal zone)'
      },
      riskSummary: 'Properly retired space asset complying with international graveyard disposal protocols.'
    };
  }

  // General evaluation based on status, age, orbit, and propulsion
  let complianceLevel: DebrisComplianceLevel = 'Compliant';
  let badgeLabel = 'ESA Zero Debris: Compliant';
  let badgeColor: 'emerald' | 'amber' | 'rose' = 'emerald';
  let esaStatus: 'Pass' | 'Warning' | 'Fail' = 'Pass';
  let fedStatus: 'Pass' | 'Warning' | 'Fail' = 'Pass';

  let esaAssessment = '';
  let fedAssessment = '';
  let strategy = '';
  let passivation = '';
  let estLifetime = '';
  let riskSummary = '';

  if (isDecommissioned) {
    // Non-active satellite
    if (orbitRegime === 'LEO') {
      complianceLevel = 'Non-Compliant';
      badgeLabel = 'Non-Compliant (Defunct Debris)';
      badgeColor = 'rose';
      esaStatus = 'Fail';
      fedStatus = 'Fail';
      esaAssessment = `NON-COMPLIANT: Satellite is inactive/defunct in LEO (${Math.round(alt)} km) without active deorbit. Violates ESA 5-year Zero Debris mandate.`;
      fedAssessment = `FAILS IADC 25-year / FCC 5-year post-mission disposal rule. Lingering in protected LEO zone.`;
      strategy = 'Uncontrolled atmospheric decay or requires Active Debris Removal (ADR)';
      passivation = hasProp ? 'Risk of unvented pressure or fuel rupture' : 'Passive craft; no propellant on board';
      estLifetime = alt < 450 ? '< 5 years (natural drag)' : alt < 700 ? '20 – 50 years' : '> 100 years';
      riskSummary = 'High collision hazard due to inability to perform conjunction avoidance maneuvers.';
    } else if (orbitRegime === 'GEO') {
      complianceLevel = alt > 36050 ? 'Compliant' : 'Non-Compliant';
      badgeColor = complianceLevel === 'Compliant' ? 'emerald' : 'rose';
      badgeLabel = complianceLevel === 'Compliant' ? 'Compliant (GEO Graveyard)' : 'Non-Compliant (GEO Drift Hazard)';
      esaStatus = complianceLevel === 'Compliant' ? 'Pass' : 'Fail';
      fedStatus = esaStatus;
      esaAssessment = complianceLevel === 'Compliant'
        ? 'COMPLIANT: Disposed > 250 km above GEO geostationary ring.'
        : 'FAILS: Dead satellite lingering inside active geostationary arc, threatening operational communications satellites.';
      fedAssessment = complianceLevel === 'Compliant'
        ? 'Passes IADC Section 5.3 GEO disposal guidelines.'
        : 'Violates IADC/FCC requirements to vacate GEO operational slot.';
      strategy = complianceLevel === 'Compliant' ? 'Graveyard orbit disposal' : 'Uncontrolled longitudinal drift';
      passivation = 'Passivation status unknown / unconfirmed';
      estLifetime = 'Indefinite (> 100,000 years)';
      riskSummary = complianceLevel === 'Compliant' ? 'Safe disposal orbit outside operational slots.' : 'Severe collision risk for geostationary communications satellites.';
    } else {
      complianceLevel = 'Watchlist';
      badgeLabel = 'Watchlist (Inactive in MEO/HEO)';
      badgeColor = 'amber';
      esaStatus = 'Warning';
      fedStatus = 'Warning';
      esaAssessment = 'MONITORED: Inactive spacecraft in high altitude orbit; stable disposal zone verification required.';
      fedAssessment = 'Passes general isolation criteria, monitored for long-term orbital crossing.';
      strategy = 'Stable medium/high disposal zone';
      passivation = 'Expected EOL passivation';
      estLifetime = 'Millennia';
      riskSummary = 'Low immediate LEO collision risk, but persistent long-term tracking target.';
    }
  } else {
    // Active satellite
    if (orbitRegime === 'LEO') {
      if (hasProp) {
        if (ageYears > 20) {
          complianceLevel = 'Watchlist';
          badgeLabel = 'ESA Watchlist (Aged > 20 Yrs)';
          badgeColor = 'amber';
          esaStatus = 'Warning';
          fedStatus = 'Warning';
          esaAssessment = `MONITORED: Operational for ${ageYears} years. Has propulsion, but nearing end-of-life reserves. Under ESA Zero Debris Charter, active deorbit within 5 years of mission end is mandatory.`;
          fedAssessment = `Compliant during active operations, but EOL disposal reserve must be verified against FCC 5-year rule.`;
          strategy = 'Controlled atmospheric reentry using remaining propellant';
          passivation = 'Mandatory propellant venting and battery isolation before reentry';
          estLifetime = 'Disposal triggered immediately upon mission termination';
          riskSummary = 'Operating beyond original design life; collision avoidance maneuvers remain active.';
        } else {
          complianceLevel = 'Compliant';
          badgeLabel = 'ESA Zero Debris: Compliant';
          badgeColor = 'emerald';
          esaStatus = 'Pass';
          fedStatus = 'Pass';
          esaAssessment = `PASS: Active propulsion system certified for collision avoidance and compliant with ESA 5-year post-mission deorbit rule (< 2,000 km LEO).`;
          fedAssessment = `Full compliance with IADC 25-year and FCC 5-year deorbit requirements.`;
          strategy = 'Autonomous or ground-commanded controlled deorbit to Pacific Ocean graveyard (Point Nemo)';
          passivation = 'Planned EOL fuel depletion burn and electrical passivation';
          estLifetime = '< 5 years post-mission';
          riskSummary = 'Active conjunction monitoring and autonomous collision avoidance capability active.';
        }
      } else {
        // Active in LEO without propulsion (e.g. Hubble, cubesats, passive science)
        if (alt < 400) {
          complianceLevel = 'Compliant';
          badgeLabel = 'Compliant (Natural Reentry < 5 Yrs)';
          badgeColor = 'emerald';
          esaStatus = 'Pass';
          fedStatus = 'Pass';
          esaAssessment = `PASS: Low altitude (${Math.round(alt)} km) ensures natural atmospheric drag decay well within ESA 5-year requirement.`;
          fedAssessment = `Passes FCC 5-year and IADC 25-year rules via natural orbital decay.`;
          strategy = 'Natural orbital decay by atmospheric drag';
          passivation = 'Electrical discharge at end-of-life';
          estLifetime = '1 – 4 years from decay altitude';
          riskSummary = 'Low debris risk due to rapid natural atmospheric burn-up.';
        } else {
          complianceLevel = 'Watchlist';
          badgeLabel = 'ESA Watchlist (No Propulsion)';
          badgeColor = 'amber';
          esaStatus = 'Warning';
          fedStatus = 'Warning';
          esaAssessment = `WARNING: Satellite operates at ${Math.round(alt)} km without active propulsion. Natural decay may exceed ESA 5-year post-mission limit.`;
          fedAssessment = `Monitored under IADC guidelines; lacks active conjunction avoidance capability.`;
          strategy = 'Passive atmospheric drag decay or future active deorbit capture';
          passivation = 'Battery isolation at mission completion';
          estLifetime = alt < 600 ? '15 – 25 years' : '50+ years';
          riskSummary = 'Cannot maneuver to avoid tracked debris; relies on other active spacecraft to steer clear.';
        }
      }
    } else if (orbitRegime === 'GEO') {
      complianceLevel = 'Compliant';
      badgeLabel = 'ESA / IADC GEO: Compliant';
      badgeColor = 'emerald';
      esaStatus = 'Pass';
      fedStatus = 'Pass';
      esaAssessment = 'PASS: Active geostationary spacecraft with station-keeping propulsion. Requires re-orbiting to GEO Graveyard (+300 km) before fuel depletion.';
      fedAssessment = 'Complies with IADC Section 5.3 guidelines for geostationary orbit protection.';
      strategy = 'Re-orbit to GEO Graveyard (+300 km above circular geostationary arc)';
      passivation = 'Depletion of residual propellant and battery isolation required upon graveyard insertion';
      estLifetime = '15+ operational years; permanent storage in graveyard orbit';
      riskSummary = 'Active station-keeping maintaining assigned orbital slot with conjunction screening.';
    } else if (orbitRegime === 'MEO') {
      complianceLevel = 'Compliant';
      badgeLabel = 'ESA / IADC MEO: Compliant';
      badgeColor = 'emerald';
      esaStatus = 'Pass';
      fedStatus = 'Pass';
      esaAssessment = 'PASS: Spacecraft operates in designated MEO navigation shell with verified disposal orbit plan.';
      fedAssessment = 'Complies with international constellation navigation slot management.';
      strategy = 'Re-orbit to dedicated MEO disposal orbit outside GPS/Galileo constellation planes';
      passivation = 'Tank venting and transmitter silencing at end of life';
      estLifetime = 'Permanent disposal in stable MEO storage orbit';
      riskSummary = 'High-reliability constellation with orbital slot phasing.';
    } else {
      // HEO
      complianceLevel = 'Compliant';
      badgeLabel = 'ESA / IADC HEO: Compliant';
      badgeColor = 'emerald';
      esaStatus = 'Pass';
      fedStatus = 'Pass';
      esaAssessment = 'PASS: Highly elliptical orbit with perigee perturbation disposal or deep space trajectory.';
      fedAssessment = 'Compliant with international deep space / high ellipse protocols.';
      strategy = 'Gravitational lunisolar perturbation leading to eventual perigee atmospheric burn';
      passivation = 'Standard EOL passivation';
      estLifetime = 'Decades to centuries';
      riskSummary = 'Traverses high altitudes with low conjunction density outside LEO/GEO.';
    }
  }

  return {
    complianceLevel,
    badgeLabel,
    badgeColor,
    ageYears,
    launchYear,
    orbitRegime,
    isActive,
    statusLabel: isActive ? 'Operational (Active)' : 'Decommissioned (Inactive)',
    esaEvaluation: {
      status: esaStatus,
      ruleName: orbitRegime === 'LEO' ? 'ESA Zero Debris Charter (5-Yr Post-Mission)' : 'ESA GEO/MEO Disposal Standard',
      requirement: orbitRegime === 'LEO' ? 'Max 5 years post-mission in protected LEO zone (< 2,000 km)' : 'Transfer to designated graveyard/disposal orbit + passivation',
      assessment: esaAssessment
    },
    federationEvaluation: {
      status: fedStatus,
      framework: 'IADC Space Debris Guidelines & FCC Regulations',
      requirement: orbitRegime === 'LEO' ? 'IADC 25-Year Rule / FCC 5-Year Rule' : 'IADC Section 5.3 GEO Ring Clearance',
      assessment: fedAssessment
    },
    collisionAvoidance: {
      capable: hasProp && isActive,
      system: hasProp ? (sat.technicalSpecs?.propulsionType || 'Chemical / Ion propulsion') : 'None (Passive / Ballistic)',
      maneuverRating: (hasProp && isActive) ? 'High' : hasProp ? 'Moderate' : 'None (Ballistic)'
    },
    disposalPlan: {
      strategy,
      passivation,
      estimatedOrbitLifetime: estLifetime
    },
    riskSummary
  };
}
