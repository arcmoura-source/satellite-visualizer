import type { SatelliteMetadata } from '../data/satellites';

export type OperatorKey =
  | 'all'
  | 'spacex'
  | 'nasa'
  | 'esa'
  | 'ussf'
  | 'roscosmos'
  | 'cnsa'
  | 'commercial';

export interface OperatorInfo {
  key: OperatorKey;
  label: string;
  shortLabel: string;
  badge: string;
  badgeColor: string;
  desc: string;
  notableCrafts: string;
}

export const MAJOR_OPERATORS: OperatorInfo[] = [
  {
    key: 'all',
    label: 'All Operators',
    shortLabel: 'All',
    badge: 'ALL',
    badgeColor: 'bg-indigo-400/20 text-indigo-300 border-indigo-400/30',
    desc: 'All civilian, government, defense & commercial space operators worldwide',
    notableCrafts: 'Complete global orbital catalog'
  },
  {
    key: 'spacex',
    label: 'SpaceX',
    shortLabel: 'SpaceX',
    badge: 'US / COM',
    badgeColor: 'bg-sky-400/20 text-sky-300 border-sky-400/30',
    desc: 'Commercial spaceflight pioneer, Starlink broadband constellation & Dragon',
    notableCrafts: 'Starlink v2-Mini, Cargo/Crew Dragon'
  },
  {
    key: 'nasa',
    label: 'NASA',
    shortLabel: 'NASA',
    badge: 'USA',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    desc: 'National Aeronautics and Space Administration — civil space & astrophysics',
    notableCrafts: 'ISS, Hubble (HST), James Webb (JWST), Landsat 9, Terra'
  },
  {
    key: 'esa',
    label: 'ESA / Europe',
    shortLabel: 'ESA',
    badge: 'ESA / EU',
    badgeColor: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30',
    desc: 'European Space Agency & EU Copernicus Earth observation & Galileo GNSS',
    notableCrafts: 'Sentinel-2A, Galileo 26, Meteosat-11, Envisat, ISS'
  },
  {
    key: 'ussf',
    label: 'U.S. Space Force / DoD',
    shortLabel: 'USSF / DoD',
    badge: 'US MIL',
    badgeColor: 'bg-purple-400/20 text-purple-300 border-purple-400/30',
    desc: 'United States Space Force & Department of Defense navigation & early warning',
    notableCrafts: 'GPS NAVSTAR IIF-12, Vanguard 1'
  },
  {
    key: 'roscosmos',
    label: 'Roscosmos',
    shortLabel: 'Roscosmos',
    badge: 'RUS',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    desc: 'State Space Corporation of the Russian Federation — GLONASS & Molniya',
    notableCrafts: 'GLONASS-K1, Molniya-1-93, ISS Zvezda'
  },
  {
    key: 'cnsa',
    label: 'CNSA / China',
    shortLabel: 'CNSA',
    badge: 'CHN',
    badgeColor: 'bg-red-500/20 text-red-300 border-red-500/30',
    desc: 'China National Space Administration & CAST — Tiangong space station & BeiDou',
    notableCrafts: 'Tiangong (CSS), BeiDou-3 M1'
  },
  {
    key: 'commercial',
    label: 'Commercial & Telecom',
    shortLabel: 'Commercial',
    badge: 'GLOBAL',
    badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/30',
    desc: 'Global commercial satellite operators (SES, OneWeb, Inmarsat, Intelsat)',
    notableCrafts: 'SES-17, O3b mPOWER, OneWeb, Inmarsat-6 F1'
  }
];

export function matchesOperator(sat: SatelliteMetadata, opKey: OperatorKey): boolean {
  if (opKey === 'all') return true;

  const text = (
    sat.name + ' ' +
    sat.country + ' ' +
    sat.manufacturer + ' ' +
    (sat.goal || '') + ' ' +
    sat.id
  ).toLowerCase();

  switch (opKey) {
    case 'spacex':
      return text.includes('spacex') || text.includes('starlink');
    case 'nasa':
      return (
        text.includes('nasa') ||
        text.includes('usgs') ||
        text.includes('noaa') ||
        text.includes('hubble') ||
        text.includes('chandra') ||
        text.includes('terra')
      );
    case 'esa':
      return (
        text.includes('esa') ||
        text.includes('european space agency') ||
        text.includes('european union') ||
        text.includes('copernicus') ||
        text.includes('galileo') ||
        text.includes('eumetsat') ||
        text.includes('envisat')
      );
    case 'ussf':
      return (
        text.includes('space force') ||
        text.includes('ussf') ||
        text.includes('navstar') ||
        text.includes('gps') ||
        text.includes('dod') ||
        text.includes('naval research') ||
        text.includes('vanguard')
      );
    case 'roscosmos':
      return (
        text.includes('roscosmos') ||
        text.includes('russia') ||
        text.includes('glonass') ||
        text.includes('molniya') ||
        text.includes('cosmos') ||
        text.includes('energia')
      );
    case 'cnsa':
      return (
        text.includes('cnsa') ||
        text.includes('china') ||
        text.includes('tiangong') ||
        text.includes('beidou') ||
        text.includes('cast')
      );
    case 'commercial':
      return (
        text.includes('ses') ||
        text.includes('oneweb') ||
        text.includes('inmarsat') ||
        text.includes('eutelsat') ||
        text.includes('viasat') ||
        text.includes('intelsat') ||
        text.includes('commercial')
      );
    default:
      return true;
  }
}
