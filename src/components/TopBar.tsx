import React, { useState, useMemo } from 'react';
import {
  type SatelliteMetadata,
  CATEGORY_LABELS,
  CATEGORY_COLORS
} from '../data/satellites';
import {
  type OrbitRegime,
  getSatelliteOrbitRegime
} from '../utils/orbital';
import {
  assessDebrisCompliance,
  type DebrisComplianceLevel
} from '../utils/debrisCompliance';
import {
  CELESTRAK_GROUPS,
  type CelesTrakGroup
} from '../utils/celestrak';
import {
  Search,
  Play,
  Pause,
  Layers,
  Sparkles,
  Info,
  Radio,
  Loader2,
  Check,
  Satellite,
  Orbit,
  X,
  ShieldAlert,
  Boxes,
  Building2
} from 'lucide-react';
import {
  type OperatorKey,
  MAJOR_OPERATORS,
  matchesOperator
} from '../utils/operators';

interface TopBarProps {
  satellites: SatelliteMetadata[];
  selectedSatellite: SatelliteMetadata | null;
  onSelectSatellite: (sat: SatelliteMetadata) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedOperator: OperatorKey;
  onChangeOperator: (operator: OperatorKey) => void;
  selectedRegimes: Set<OrbitRegime>;
  onToggleRegime: (regime: OrbitRegime) => void;
  onSelectAllRegimes: (selectAll: boolean) => void;
  selectedStatusFilter: 'all' | 'active' | 'decommissioned';
  onChangeStatusFilter: (status: 'all' | 'active' | 'decommissioned') => void;
  selectedComplianceFilter: 'all' | DebrisComplianceLevel;
  onChangeComplianceFilter: (level: 'all' | DebrisComplianceLevel) => void;
  showAllTrajectories: boolean;
  onToggleAllTrajectories: (value: boolean) => void;
  timeSpeed: number;
  onChangeTimeSpeed: (speed: number) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onLoadCelesTrakGroup: (group: CelesTrakGroup) => Promise<void>;
  isLoadingCelesTrak: boolean;
  loadingGroupName?: string | null;
}

const REGIMES_INFO: { key: OrbitRegime; name: string; altText: string; desc: string }[] = [
  {
    key: 'LEO',
    name: 'Low Earth Orbit',
    altText: '< 2,000 km',
    desc: 'Space stations (ISS, Tiangong), Hubble, Starlink, Sentinel-2, Envisat'
  },
  {
    key: 'MEO',
    name: 'Medium Earth Orbit',
    altText: '2,000 – 35,000 km',
    desc: 'GPS, Galileo, GLONASS, BeiDou, Vanguard 1'
  },
  {
    key: 'GEO',
    name: 'Geostationary Orbit',
    altText: '~35,786 km',
    desc: 'Meteosat-11, GOES-16, SES-17, GOES-8 Graveyard'
  },
  {
    key: 'HEO',
    name: 'High / Elliptical Orbit',
    altText: '> 36,000 km',
    desc: 'Molniya orbits, Chandra X-ray, Deep Space / Sun-Earth L2'
  }
];

export const TopBar: React.FC<TopBarProps> = ({
  satellites,
  selectedSatellite,
  onSelectSatellite,
  selectedCategory,
  onSelectCategory,
  selectedOperator,
  onChangeOperator,
  selectedRegimes,
  onToggleRegime,
  onSelectAllRegimes,
  selectedStatusFilter,
  onChangeStatusFilter,
  selectedComplianceFilter,
  onChangeComplianceFilter,
  showAllTrajectories,
  onToggleAllTrajectories,
  isPaused,
  onTogglePause,
  searchQuery,
  onSearchChange,
  onLoadCelesTrakGroup,
  isLoadingCelesTrak,
  loadingGroupName
}) => {
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showCelesTrakModal, setShowCelesTrakModal] = useState(false);
  const [showTypesMenu, setShowTypesMenu] = useState(false);
  const [showOperatorMenu, setShowOperatorMenu] = useState(false);
  const [showOrbitMenu, setShowOrbitMenu] = useState(false);
  const [showDebrisMenu, setShowDebrisMenu] = useState(false);
  const [syncedGroupName, setSyncedGroupName] = useState<string | null>(null);

  const activeOperatorInfo = useMemo(() => {
    return MAJOR_OPERATORS.find(op => op.key === selectedOperator) || MAJOR_OPERATORS[0];
  }, [selectedOperator]);

  const categories = [
    {
      key: 'all',
      label: 'All Types',
      desc: 'Complete orbital fleet across all disciplines & mission profiles',
      badgeColor: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/30'
    },
    {
      key: 'stations',
      label: CATEGORY_LABELS.stations,
      desc: 'Crewed orbital laboratories & habitable space outposts (ISS, Tiangong)',
      badgeColor: 'bg-rose-400/20 text-rose-300 border-rose-400/30'
    },
    {
      key: 'earth',
      label: CATEGORY_LABELS.earth,
      desc: 'Multispectral remote sensing & land/ocean monitoring (Sentinel-2, Landsat)',
      badgeColor: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30'
    },
    {
      key: 'communications',
      label: CATEGORY_LABELS.communications,
      desc: 'Broadband mega-constellations & GEO telecom relays (Starlink, SES, Intelsat)',
      badgeColor: 'bg-sky-400/20 text-sky-300 border-sky-400/30'
    },
    {
      key: 'navigation',
      label: CATEGORY_LABELS.navigation,
      desc: 'Medium Earth Orbit global positioning systems (GPS, Galileo, GLONASS)',
      badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/30'
    },
    {
      key: 'weather',
      label: CATEGORY_LABELS.weather,
      desc: 'Geostationary & polar meteorological observatories (GOES, Meteosat)',
      badgeColor: 'bg-purple-400/20 text-purple-300 border-purple-400/30'
    },
    {
      key: 'science',
      label: CATEGORY_LABELS.science,
      desc: 'Astrophysics, space telescopes & deep space observation (Hubble, JWST, Chandra)',
      badgeColor: 'bg-indigo-400/20 text-indigo-300 border-indigo-400/30'
    }
  ];

  const activeCategoryLabel = selectedCategory === 'all'
    ? 'All'
    : (CATEGORY_LABELS[selectedCategory as keyof typeof CATEGORY_LABELS] || selectedCategory);

  // Count satellites per orbital regime
  const regimeCounts = useMemo(() => {
    const counts: Record<OrbitRegime, number> = { LEO: 0, MEO: 0, GEO: 0, HEO: 0 };
    satellites.forEach(s => {
      const r = getSatelliteOrbitRegime(s);
      if (counts[r] !== undefined) counts[r]++;
    });
    return counts;
  }, [satellites]);

  // Compute space debris statistics
  const debrisStats = useMemo(() => {
    let active = 0;
    let decommissioned = 0;
    let compliant = 0;
    let watchlist = 0;
    let nonCompliant = 0;
    let totalAge = 0;

    satellites.forEach(s => {
      const assessment = assessDebrisCompliance(s);
      if (assessment.isActive) active++;
      else decommissioned++;

      if (assessment.complianceLevel === 'Compliant') compliant++;
      else if (assessment.complianceLevel === 'Watchlist') watchlist++;
      else nonCompliant++;

      totalAge += assessment.ageYears;
    });

    const avgAge = satellites.length > 0 ? (totalAge / satellites.length).toFixed(1) : '0';
    return { active, decommissioned, compliant, watchlist, nonCompliant, avgAge };
  }, [satellites]);

  const filteredSatellites = useMemo(() => {
    return satellites.filter(sat => {
      const regime = getSatelliteOrbitRegime(sat);
      const matchesRegime = selectedRegimes.has(regime);
      const matchesCategory = selectedCategory === 'all' || sat.category === selectedCategory;

      const isDecom = (sat.status || '').toUpperCase().includes('DECOMMISSION') || (sat.status || '').toUpperCase().includes('DEFUNCT');
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'active' && !isDecom) ||
        (selectedStatusFilter === 'decommissioned' && isDecom);

      const debris = assessDebrisCompliance(sat);
      const matchesCompliance =
        selectedComplianceFilter === 'all' ||
        debris.complianceLevel === selectedComplianceFilter;

      const matchesOp = matchesOperator(sat, selectedOperator);

      const matchesSearch =
        sat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.noradId.toString().includes(searchQuery);

      return matchesRegime && matchesCategory && matchesOp && matchesStatus && matchesCompliance && matchesSearch;
    });
  }, [satellites, selectedRegimes, selectedCategory, selectedOperator, selectedStatusFilter, selectedComplianceFilter, searchQuery]);

  const handleSyncGroup = async (group: CelesTrakGroup) => {
    await onLoadCelesTrakGroup(group);
    setSyncedGroupName(group.name);
    setTimeout(() => setShowCelesTrakModal(false), 800);
  };

  const isDebrisFilterActive = selectedStatusFilter !== 'all' || selectedComplianceFilter !== 'all';

  return (
    <>
      {/* Click outside backdrop for dropdown menus */}
      {(showTypesMenu || showOperatorMenu || showOrbitMenu || showDebrisMenu) && (
        <div
          className="fixed inset-0 z-30 bg-transparent"
          onClick={() => {
            setShowTypesMenu(false);
            setShowOperatorMenu(false);
            setShowOrbitMenu(false);
            setShowDebrisMenu(false);
          }}
        />
      )}

      {/* ── Full-width horizontal top navigation bar ── */}
      <header
        className="topbar-surface w-full flex items-center justify-between gap-0 shrink-0 z-40 relative"
        style={{ height: '52px' }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 border-r border-white/8 h-full shrink-0">
          <Satellite className="w-4 h-4 text-emerald-400/80" />
          <div>
            <div className="text-[11px] font-bold tracking-widest text-zinc-100 uppercase leading-none">
              SAT RADAR
            </div>
            <div className="text-[9px] text-zinc-400 tracking-wide leading-none mt-0.5">
              Orbital Tracking & Debris Monitor
            </div>
          </div>
          {/* Loading indicator */}
          {isLoadingCelesTrak ? (
            <div className="flex items-center gap-1.5 ml-2 text-[10px] text-zinc-300">
              <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
              <span className="hidden lg:inline">{loadingGroupName ?? 'Loading…'}</span>
            </div>
          ) : (
            <span className="text-[10px] text-zinc-400 font-mono ml-2 shrink-0 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
              {filteredSatellites.length}/{satellites.length} targets
            </span>
          )}
        </div>

        {/* Center: Search & Core Filter Dropdowns (Types, Orbit, Debris) */}
        <div className="flex items-center gap-2 px-3 h-full flex-1 min-w-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {/* Search */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-md px-2.5 py-1.5 w-32 md:w-36 lg:w-44 shrink-0">
            <Search className="w-3 h-3 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search target…"
              className="bg-transparent text-[11px] text-zinc-100 placeholder-zinc-500 outline-none w-full"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-zinc-400 hover:text-white text-[10px] leading-none"
              >
                ✕
              </button>
            )}
          </div>

          {/* ── 1. Types & Modality Filter Dropdown ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => {
                setShowTypesMenu(prev => !prev);
                setShowOperatorMenu(false);
                setShowOrbitMenu(false);
                setShowDebrisMenu(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
                selectedCategory !== 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : showTypesMenu
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
              title="Filter satellites by mission type / modality"
            >
              <Boxes className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Types:</span>
              <span className="sm:hidden">Type:</span>
              <span className="font-mono text-[10px] bg-white/10 px-1.5 py-0.2 rounded text-zinc-200">
                {activeCategoryLabel}
              </span>
            </button>

            {/* Types Dropdown Menu */}
            {showTypesMenu && (
              <div className="absolute left-0 top-full mt-2 w-84 panel-surface rounded-xl p-3.5 shadow-2xl border border-white/12 z-50 animate-in fade-in zoom-in-95 space-y-3">
                <div className="flex items-center justify-between border-b border-white/8 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-cyan-400" />
                    <div>
                      <span className="text-xs font-semibold text-zinc-100 block">Mission Types & Modality</span>
                      <span className="text-[9.5px] text-zinc-400">Classify orbital targets by payload objective</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onSelectCategory('all');
                      setShowTypesMenu(false);
                    }}
                    className="text-[10px] text-zinc-300 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/8 font-medium transition-colors"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                  {categories.map((cat) => {
                    const isSelected = selectedCategory === cat.key;
                    const count = cat.key === 'all'
                      ? satellites.length
                      : satellites.filter(s => s.category === cat.key).length;
                    return (
                      <div
                        key={cat.key}
                        onClick={() => {
                          onSelectCategory(cat.key);
                          setShowTypesMenu(false);
                        }}
                        className={`p-2 rounded-lg cursor-pointer transition-all flex items-start justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-white/10 border border-white/20 text-zinc-100 shadow-sm'
                            : 'bg-white/2 border border-transparent text-zinc-400 hover:bg-white/5 opacity-80'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-semibold ${isSelected ? 'text-cyan-300' : 'text-zinc-200'}`}>
                              {cat.label}
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${cat.badgeColor}`}>
                              {count}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-zinc-400 mt-0.5 leading-tight">{cat.desc}</div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-white/8 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>Filtered: <b className="text-cyan-400 font-mono">{filteredSatellites.length}</b> satellites</span>
                  <button
                    onClick={() => setShowTypesMenu(false)}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-zinc-200 font-medium transition-colors text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── 2. Space Agency & Operator Filter Dropdown ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => {
                setShowOperatorMenu(prev => !prev);
                setShowTypesMenu(false);
                setShowOrbitMenu(false);
                setShowDebrisMenu(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
                selectedOperator !== 'all'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : showOperatorMenu
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
              title="Filter satellites by space agency or commercial operator (SpaceX, NASA, ESA, Roscosmos, CNSA...)"
            >
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Operator:</span>
              <span className="sm:hidden">Op:</span>
              <span className="font-mono text-[10px] bg-white/10 px-1.5 py-0.2 rounded text-zinc-200">
                {activeOperatorInfo.shortLabel}
              </span>
            </button>

            {/* Operator Dropdown Menu */}
            {showOperatorMenu && (
              <div className="absolute left-0 top-full mt-2 w-84 md:w-92 panel-surface rounded-xl p-3.5 shadow-2xl border border-white/12 z-50 animate-in fade-in zoom-in-95 space-y-3">
                <div className="flex items-center justify-between border-b border-white/8 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <div>
                      <span className="text-xs font-semibold text-zinc-100 block">Space Agencies & Operators</span>
                      <span className="text-[9.5px] text-zinc-400">Civil agencies, defense forces & commercial fleets</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onChangeOperator('all');
                      setShowOperatorMenu(false);
                    }}
                    className="text-[10px] text-zinc-300 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/8 font-medium transition-colors"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                  {MAJOR_OPERATORS.map((op) => {
                    const isSelected = selectedOperator === op.key;
                    const count = op.key === 'all'
                      ? satellites.length
                      : satellites.filter(s => matchesOperator(s, op.key)).length;
                    return (
                      <div
                        key={op.key}
                        onClick={() => {
                          onChangeOperator(op.key);
                          setShowOperatorMenu(false);
                        }}
                        className={`p-2 rounded-lg cursor-pointer transition-all flex items-start justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-white/10 border border-white/20 text-zinc-100 shadow-sm'
                            : 'bg-white/2 border border-transparent text-zinc-400 hover:bg-white/5 opacity-80'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-semibold ${isSelected ? 'text-indigo-300' : 'text-zinc-200'}`}>
                              {op.label}
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${op.badgeColor}`}>
                              {count}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-zinc-400 mt-0.5 leading-tight">{op.desc}</div>
                          <div className="text-[9px] text-zinc-400/80 mt-0.5 truncate font-mono">
                            Notable: {op.notableCrafts}
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-white/8 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>Filtered: <b className="text-indigo-400 font-mono">{filteredSatellites.length}</b> satellites</span>
                  <button
                    onClick={() => setShowOperatorMenu(false)}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-zinc-200 font-medium transition-colors text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── 3. Orbit Regime Filter Button (LEO, MEO, GEO) ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => {
                setShowOrbitMenu(prev => !prev);
                setShowDebrisMenu(false);
                setShowTypesMenu(false);
                setShowOperatorMenu(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
                selectedRegimes.size < 4
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : showOrbitMenu
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
              title="Filter satellites by orbital regime: LEO, MEO, GEO, HEO"
            >
              <Orbit className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden xl:inline">Orbit:</span>
              <span className="font-mono text-[10px] bg-white/10 px-1.5 py-0.2 rounded text-zinc-200">
                {selectedRegimes.size === 4
                  ? 'All'
                  : Array.from(selectedRegimes).join(', ')}
              </span>
            </button>

            {/* Orbit Regime Dropdown Box */}
            {showOrbitMenu && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-80 panel-surface rounded-xl p-3.5 shadow-2xl border border-white/12 z-50 animate-in fade-in zoom-in-95 space-y-3">
                <div className="flex items-center justify-between border-b border-white/8 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Orbit className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-zinc-100">Orbital Regime Filter</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px]">
                    <button
                      onClick={() => onSelectAllRegimes(true)}
                      className="text-zinc-300 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/8 font-medium transition-colors"
                    >
                      Select All
                    </button>
                    <span className="text-zinc-600">•</span>
                    <button
                      onClick={() => onSelectAllRegimes(false)}
                      className="text-zinc-300 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/8 font-medium transition-colors"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Checkbox Options */}
                <div className="space-y-1.5">
                  {REGIMES_INFO.map(reg => {
                    const isChecked = selectedRegimes.has(reg.key);
                    const count = regimeCounts[reg.key] || 0;
                    return (
                      <div
                        key={reg.key}
                        onClick={() => onToggleRegime(reg.key)}
                        className={`p-2.5 rounded-lg cursor-pointer transition-all flex items-start gap-2.5 ${
                          isChecked
                            ? 'bg-white/8 border border-white/12 text-zinc-100'
                            : 'bg-white/2 border border-transparent text-zinc-400 hover:bg-white/5 opacity-70'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-0.5 accent-emerald-500 rounded cursor-pointer w-3.5 h-3.5"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-zinc-200">
                              {reg.key} <span className="font-normal text-zinc-400">— {reg.name}</span>
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-emerald-400 font-medium">
                              {count}
                            </span>
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-0.5 flex items-center justify-between">
                            <span className="truncate pr-2">{reg.desc}</span>
                            <span className="font-mono text-zinc-400 shrink-0">{reg.altText}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-white/8 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>Visible on 3D globe: <b className="text-emerald-400 font-mono">{filteredSatellites.length}</b></span>
                  <button
                    onClick={() => setShowOrbitMenu(false)}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-zinc-200 font-medium transition-colors text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── 4. Space Debris Assessment Filter Button ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => {
                setShowDebrisMenu(prev => !prev);
                setShowOrbitMenu(false);
                setShowTypesMenu(false);
                setShowOperatorMenu(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
                isDebrisFilterActive
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : showDebrisMenu
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
              title="Space Debris Assessment (Active/Defunct Status & ESA / IADC Compliance)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Space Debris Assessment:</span>
              <span className="md:hidden">Debris:</span>
              <span className="font-mono text-[10px] bg-white/10 px-1.5 py-0.2 rounded text-zinc-200">
                {selectedStatusFilter === 'decommissioned'
                  ? 'Debris Only'
                  : selectedStatusFilter === 'active'
                  ? 'Active Only'
                  : selectedComplianceFilter !== 'all'
                  ? selectedComplianceFilter
                  : 'All'}
              </span>
            </button>

            {/* Debris Filter Dropdown Box */}
            {showDebrisMenu && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-84 panel-surface rounded-xl p-3.5 shadow-2xl border border-white/12 z-50 animate-in fade-in zoom-in-95 space-y-3">
                <div className="flex items-center justify-between border-b border-white/8 pb-2">
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-xs font-semibold text-zinc-100 block">Space Debris Assessment</span>
                      <span className="text-[9.5px] text-zinc-400">ESA Zero Debris Charter & IADC Regulations</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onChangeStatusFilter('all');
                      onChangeComplianceFilter('all');
                    }}
                    className="text-[10px] text-zinc-300 hover:text-white px-1.5 py-0.5 rounded hover:bg-white/8 font-medium transition-colors"
                  >
                    Reset
                  </button>
                </div>

                {/* Fleet Metrics Overview */}
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] bg-white/3 p-2 rounded-lg border border-white/6 font-mono">
                  <div>
                    <span className="text-zinc-400 block text-[9px]">ACTIVE FLEET</span>
                    <span className="text-emerald-400 font-semibold">{debrisStats.active}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">DEFUNCT / DEBRIS</span>
                    <span className="text-rose-400 font-semibold">{debrisStats.decommissioned}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px]">AVG ORBIT AGE</span>
                    <span className="text-zinc-200 font-semibold">{debrisStats.avgAge} yrs</span>
                  </div>
                </div>

                {/* Operational State Filter */}
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                    Operational Status
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { key: 'all', label: 'All Fleet', count: satellites.length },
                      { key: 'active', label: 'Active', count: debrisStats.active },
                      { key: 'decommissioned', label: 'Debris / Dead', count: debrisStats.decommissioned }
                    ].map(st => (
                      <button
                        key={st.key}
                        onClick={() => onChangeStatusFilter(st.key as any)}
                        className={`p-1.5 rounded text-[10.5px] font-medium transition-all text-center ${
                          selectedStatusFilter === st.key
                            ? 'bg-white/12 text-white border border-white/20'
                            : 'bg-white/3 text-zinc-400 hover:bg-white/6'
                        }`}
                      >
                        <div>{st.label}</div>
                        <div className="text-[9.5px] font-mono text-zinc-400 mt-0.5">({st.count})</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* ESA Zero Debris / IADC Compliance Filter */}
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                    ESA Zero Debris & IADC Rating
                  </span>
                  <div className="space-y-1">
                    {[
                      {
                        key: 'all',
                        label: 'All Compliance Levels',
                        desc: 'Full orbital catalog',
                        count: satellites.length,
                        color: 'text-zinc-200'
                      },
                      {
                        key: 'Compliant',
                        label: 'Compliant (Low Risk)',
                        desc: 'Active propulsion, 5-yr deorbit reserve or < 5-yr natural drag',
                        count: debrisStats.compliant,
                        color: 'text-emerald-400'
                      },
                      {
                        key: 'Watchlist',
                        label: 'Watchlist (Medium Risk)',
                        desc: 'Aged > 20 yrs or passive craft in LEO/MEO requiring disposal plan',
                        count: debrisStats.watchlist,
                        color: 'text-amber-400'
                      },
                      {
                        key: 'Non-Compliant',
                        label: 'Non-Compliant (High Debris Risk)',
                        desc: 'Defunct objects lingering in protected LEO/GEO zones without deorbit',
                        count: debrisStats.nonCompliant,
                        color: 'text-rose-400'
                      }
                    ].map(lvl => {
                      const isSelected = selectedComplianceFilter === lvl.key;
                      return (
                        <div
                          key={lvl.key}
                          onClick={() => onChangeComplianceFilter(lvl.key as any)}
                          className={`p-2 rounded-lg cursor-pointer transition-all flex items-start justify-between gap-2 ${
                            isSelected
                              ? 'bg-white/8 border border-white/15 text-zinc-100'
                              : 'bg-white/2 border border-transparent text-zinc-400 hover:bg-white/5 opacity-80'
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className={`text-xs font-semibold ${lvl.color}`}>{lvl.label}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-zinc-300">
                                {lvl.count}
                              </span>
                            </div>
                            <div className="text-[9.5px] text-zinc-400 mt-0.5 leading-tight">{lvl.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/8 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>Filtered: <b className="text-emerald-400 font-mono">{filteredSatellites.length}</b> satellites</span>
                  <button
                    onClick={() => setShowDebrisMenu(false)}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-zinc-200 font-medium transition-colors text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5 px-3 border-l border-white/8 h-full shrink-0">
          {/* Live CelesTrak Import Button */}
          <button
            onClick={() => setShowCelesTrakModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            title="Import live TLE constellation from CelesTrak"
          >
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden xl:inline">Live Fleet</span>
          </button>

          {/* Catalog */}
          <button
            onClick={() => setShowCatalogModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            title="Full satellite catalog"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Catalog</span>
          </button>

          {/* Orbits lines toggle */}
          <button
            onClick={() => onToggleAllTrajectories(!showAllTrajectories)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all ${
              showAllTrajectories
                ? 'bg-white/10 text-white border border-white/12'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
            title="Toggle all orbital trajectory lines"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Orbits: <b>{showAllTrajectories ? 'All' : 'Focus'}</b></span>
          </button>

          {/* Pause/Resume */}
          <button
            onClick={onTogglePause}
            className={`p-1.5 rounded-md transition-colors ${
              isPaused ? 'bg-white/12 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
            title={isPaused ? 'Resume simulation' : 'Pause simulation'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          {/* About */}
          <button
            onClick={() => setShowAboutModal(true)}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded-md hover:bg-white/5 transition-colors"
            title="About SAT RADAR"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── CelesTrak Import Modal ── */}
      {showCelesTrakModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel-surface border border-white/12 rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-zinc-100">Live CelesTrak Orbital Fleet Sync</h3>
              </div>
              <button onClick={() => setShowCelesTrakModal(false)} className="text-zinc-400 hover:text-white p-1 rounded hover:bg-white/10">✕</button>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Select an official NORAD constellation group to fetch current two-line element sets (TLE) and propagate real-time orbital ephemeris with SGP4:
            </p>
            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {CELESTRAK_GROUPS.map((grp) => (
                <div
                  key={grp.id}
                  onClick={() => !isLoadingCelesTrak && handleSyncGroup(grp)}
                  className="p-3 rounded-lg panel-card hover:bg-white/5 cursor-pointer transition-colors flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-xs text-zinc-200 flex items-center space-x-2">
                      <span>{grp.name}</span>
                      <span className="text-[10px] text-zinc-400 font-mono bg-white/5 px-1.5 py-0.2 rounded">{grp.groupKey}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{grp.description}</div>
                  </div>
                  <div className="flex-shrink-0 ml-3">
                    {isLoadingCelesTrak ? (
                      <Loader2 className="w-4 h-4 text-zinc-400 animate-spin" />
                    ) : syncedGroupName === grp.name ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <span className="text-[11px] bg-white/8 hover:bg-white/15 text-zinc-200 border border-white/10 px-2.5 py-1 rounded font-medium transition-colors">
                        Load
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2 border-t border-white/10">
              <button
                onClick={() => setShowCelesTrakModal(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs bg-white/8 text-zinc-300 hover:text-white hover:bg-white/15 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Catalog Modal ── */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel-surface border border-white/12 rounded-xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-[#0a1628]/80">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-zinc-100">
                  Satellite Catalog ({filteredSatellites.length} matching targets)
                </h3>
              </div>
              <button onClick={() => setShowCatalogModal(false)} className="text-zinc-400 hover:text-white p-1 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter pills & regime summary inside modal */}
            <div className="p-2.5 border-b border-white/10 bg-[#0a1628]/40 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => onSelectCategory(cat.key)}
                    className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat.key
                        ? 'bg-white/12 text-white font-medium border border-white/12'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Status & Debris pills inside modal */}
              <div className="flex items-center gap-1 text-[11px] font-mono">
                <button
                  onClick={() => onChangeStatusFilter(selectedStatusFilter === 'all' ? 'active' : selectedStatusFilter === 'active' ? 'decommissioned' : 'all')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                    selectedStatusFilter === 'all'
                      ? 'bg-white/5 text-zinc-300 border-white/10'
                      : selectedStatusFilter === 'active'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  }`}
                  title="Cycle Operational Status Filter"
                >
                  Status: {selectedStatusFilter.toUpperCase()}
                </button>
              </div>
            </div>

            {/* Satellite Grid */}
            <div className="p-3.5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {filteredSatellites.map((sat) => {
                const isSelected = selectedSatellite?.id === sat.id;
                const catColor = CATEGORY_COLORS[sat.category] || '#22c55e';
                const regime = getSatelliteOrbitRegime(sat);
                const debris = assessDebrisCompliance(sat);
                return (
                  <div
                    key={sat.id}
                    onClick={() => { onSelectSatellite(sat); setShowCatalogModal(false); }}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-white/10 border-emerald-500/50 text-white shadow-sm'
                        : 'panel-card hover:bg-white/5 hover:border-white/12'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="font-semibold text-zinc-100 text-xs truncate">{sat.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-emerald-300">
                          {regime}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: debris.isActive ? catColor : '#f43f5e' }}
                        />
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-400 font-mono mt-0.5 flex items-center justify-between">
                      <span>NORAD #{sat.noradId}</span>
                      <span>{sat.country}</span>
                    </div>

                    {/* Operational State & Debris Badge */}
                    <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                      <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-mono ${
                        debris.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                      }`}>
                        {debris.isActive ? 'Active' : 'Defunct'} • {debris.ageYears}y
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-mono border ${
                        debris.complianceLevel === 'Compliant'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : debris.complianceLevel === 'Watchlist'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      }`}>
                        ESA: {debris.complianceLevel}
                      </span>
                    </div>

                    <div className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {sat.goal}
                    </div>

                    <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                      <span>Propulsion: <b className="text-zinc-200">{sat.technicalSpecs.hasPropulsion ? 'Yes' : 'No'}</b></span>
                      <span>Launch: {sat.launchDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── About Modal ── */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel-surface border border-white/12 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center space-x-2 text-zinc-100">
                <Satellite className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm tracking-wider uppercase">SAT RADAR</h3>
              </div>
              <button onClick={() => setShowAboutModal(false)} className="text-zinc-400 hover:text-white p-1 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              High-precision 3D satellite visualization and telemetry console powered by SGP4 orbital propagation with full ESA Zero Debris and Space Debris Mitigation assessment.
            </p>
            <div className="panel-card p-3 rounded-lg text-xs space-y-2 text-zinc-300">
              <div className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><b>ESA Zero Debris Charter (2030):</b> Evaluates whether LEO satellites deorbit within 5 years post-mission, GEO spacecraft re-orbit to graveyard orbits (+300 km), and collision avoidance maneuvers remain active.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><b>Active vs Defunct Tracking:</b> Operational spacecraft appear in green, while dead or decommissioned satellites (such as Envisat and Vanguard 1) appear in warning rose markers.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><b>Orbital Age & Lifespan:</b> Real-time tracking of mission longevity, design life expiration, and end-of-life passivation.</span>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowAboutModal(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs bg-white/8 text-zinc-200 hover:text-white hover:bg-white/15 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
