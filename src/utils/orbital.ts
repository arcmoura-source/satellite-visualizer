import * as satellite from 'satellite.js';
import * as THREE from 'three';
import type { SatelliteMetadata } from '../data/satellites';

export const EARTH_RADIUS_UNITS = 10;
export const REAL_EARTH_RADIUS_KM = 6371;

export interface SatelliteLiveTelemetry {
  position3D: THREE.Vector3;
  latitude: number;
  longitude: number;
  altitudeKm: number;
  velocityKmh: number;
  periodMinutes: number;
  inclinationDeg: number;
}

export type OrbitRegime = 'LEO' | 'MEO' | 'GEO' | 'HEO';

export function getSatelliteOrbitRegime(sat: SatelliteMetadata): OrbitRegime {
  if (sat.tleLine2 && sat.tleLine2.length >= 63) {
    const meanMotionStr = sat.tleLine2.substring(52, 63).trim();
    const meanMotion = parseFloat(meanMotionStr); // revs per day
    const eccentricityStr = sat.tleLine2.substring(26, 33).trim();
    const eccentricity = parseFloat('0.' + eccentricityStr);

    if (!isNaN(meanMotion) && meanMotion > 0) {
      // High eccentricity (> 0.25) is characteristic of HEO (Molniya, GTO, Chandra, etc.)
      if (!isNaN(eccentricity) && eccentricity > 0.25) {
        return 'HEO';
      }
      if (meanMotion >= 11.25) return 'LEO'; // period < ~128 min, altitude < 2,000 km
      if (meanMotion >= 1.2) return 'MEO';  // 2,000 to ~35,000 km (GPS, Galileo, Glonass, O3b)
      if (meanMotion >= 0.85 && meanMotion <= 1.15) return 'GEO'; // ~35,786 km (~24-hour period)
      return 'HEO';
    }
  }
  return 'LEO';
}

// Convert geodetic (lat, lon in degrees, altitude in km) to 3D Three.js coordinates
// Uses true physically proportional orbital scaling with Earth radius = 10 units (6,371 km)
export function latLonAltToVector3(
  latitudeDeg: number,
  longitudeDeg: number,
  altitudeKm: number,
  earthRadius: number = EARTH_RADIUS_UNITS
): THREE.Vector3 {
  const phi = (90 - latitudeDeg) * (Math.PI / 180);
  const theta = (longitudeDeg + 180) * (Math.PI / 180);

  // True physical scale: 1 unit = 637.1 km
  // Ex: LEO (400 km) -> radius = 10 * (1 + 400/6371) = 10.63 units
  // Ex: GPS (20,200 km) -> radius = 10 * (1 + 20200/6371) = 41.71 units
  // Ex: GEO (35,786 km) -> radius = 10 * (1 + 35786/6371) = 66.16 units
  const radius = earthRadius * (1 + Math.max(0, altitudeKm) / REAL_EARTH_RADIUS_KM);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// Cache for parsed satrecs
const satrecCache = new Map<string, satellite.SatRec>();

export function getSatRec(sat: SatelliteMetadata): satellite.SatRec {
  if (!satrecCache.has(sat.id)) {
    const satrec = satellite.twoline2satrec(sat.tleLine1, sat.tleLine2);
    satrecCache.set(sat.id, satrec);
  }
  return satrecCache.get(sat.id)!;
}

// Calculate live position and telemetry for a satellite at a given timestamp
export function computeSatelliteTelemetry(
  sat: SatelliteMetadata,
  date: Date
): SatelliteLiveTelemetry | null {
  try {
    const satrec = getSatRec(sat);
    const posAndVel = satellite.propagate(satrec, date);

    if (!posAndVel.position || !posAndVel.velocity || typeof posAndVel.position === 'boolean' || typeof posAndVel.velocity === 'boolean') {
      return null;
    }

    const gmst = satellite.gstime(date);
    const geodetic = satellite.eciToGeodetic(posAndVel.position, gmst);

    const latDeg = satellite.degreesLat(geodetic.latitude);
    const lonDeg = satellite.degreesLong(geodetic.longitude);
    const altKm = geodetic.height;

    // Velocity magnitude in km/s -> km/h
    const vx = posAndVel.velocity.x;
    const vy = posAndVel.velocity.y;
    const vz = posAndVel.velocity.z;
    const speedKmS = Math.sqrt(vx * vx + vy * vy + vz * vz);
    const velocityKmh = speedKmS * 3600;

    // Orbital period from mean motion (revs per day)
    const revsPerDay = satrec.no ? (satrec.no * 1440) / (2 * Math.PI) : 15.0;
    const periodMinutes = revsPerDay > 0 ? 1440 / revsPerDay : 95;

    // Inclination in degrees
    const inclinationDeg = satrec.inclo ? (satrec.inclo * 180) / Math.PI : 0;

    const position3D = latLonAltToVector3(latDeg, lonDeg, altKm);

    return {
      position3D,
      latitude: latDeg,
      longitude: lonDeg,
      altitudeKm: Math.round(altKm),
      velocityKmh: Math.round(velocityKmh),
      periodMinutes: Math.round(periodMinutes * 10) / 10,
      inclinationDeg: Math.round(inclinationDeg * 10) / 10
    };
  } catch (err) {
    console.error(`Error propagating satellite ${sat.name}:`, err);
    return null;
  }
}

// Generate the 3D trajectory path for a full orbit
export function computeOrbitTrajectory(
  sat: SatelliteMetadata,
  currentDate: Date,
  numPoints: number = 180
): THREE.Vector3[] {
  const satrec = getSatRec(sat);
  const revsPerDay = satrec.no ? (satrec.no * 1440) / (2 * Math.PI) : 15.0;
  const periodMinutes = revsPerDay > 0 ? 1440 / revsPerDay : 95;

  // We compute one full orbital period centered around currentDate
  const durationMs = periodMinutes * 60 * 1000;
  const stepMs = durationMs / numPoints;
  const startTime = currentDate.getTime() - durationMs * 0.5;

  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const pointDate = new Date(startTime + i * stepMs);
    try {
      const posAndVel = satellite.propagate(satrec, pointDate);
      if (posAndVel.position && typeof posAndVel.position !== 'boolean') {
        const gmst = satellite.gstime(pointDate);
        const geodetic = satellite.eciToGeodetic(posAndVel.position, gmst);
        const lat = satellite.degreesLat(geodetic.latitude);
        const lon = satellite.degreesLong(geodetic.longitude);
        const alt = geodetic.height;
        points.push(latLonAltToVector3(lat, lon, alt));
      }
    } catch {
      // ignore individual sample errors
    }
  }

  return points;
}
