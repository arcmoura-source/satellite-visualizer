import { useState, useCallback, useMemo, useEffect } from 'react';
import { SATELLITE_CATALOG, type SatelliteMetadata } from './data/satellites';
import {
  type SatelliteLiveTelemetry,
  type OrbitRegime,
  getSatelliteOrbitRegime
} from './utils/orbital';
import {
  assessDebrisCompliance,
  type DebrisComplianceLevel
} from './utils/debrisCompliance';
import { fetchCelesTrakTLEs, CELESTRAK_GROUPS, type CelesTrakGroup } from './utils/celestrak';
import { type OperatorKey, matchesOperator } from './utils/operators';
import { GlobeVisualizer } from './components/GlobeVisualizer';
import { SatelliteInfoPanel } from './components/SatelliteInfoPanel';
import { SatelliteAgentPanel } from './components/SatelliteAgentPanel';
import { TopBar } from './components/TopBar';

export function App() {
  const [satellites, setSatellites] = useState<SatelliteMetadata[]>(SATELLITE_CATALOG);
  // Default to ISS selected so the user immediately experiences the full two-panel interface and trajectory
  const [selectedSatellite, setSelectedSatellite] = useState<SatelliteMetadata | null>(SATELLITE_CATALOG[0]);
  const [currentTelemetry, setCurrentTelemetry] = useState<SatelliteLiveTelemetry | null>(null);
  const [isLoadingCelesTrak, setIsLoadingCelesTrak] = useState<boolean>(false);
  const [loadingGroupName, setLoadingGroupName] = useState<string | null>(null);

  // Orbital Regime filter (LEO, MEO, GEO, HEO)
  const [selectedRegimes, setSelectedRegimes] = useState<Set<OrbitRegime>>(
    new Set<OrbitRegime>(['LEO', 'MEO', 'GEO', 'HEO'])
  );

  // Operational state filter ('all' | 'active' | 'decommissioned')
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | 'active' | 'decommissioned'>('all');

  // Space Debris & ESA Zero Debris Compliance filter
  const [selectedComplianceFilter, setSelectedComplianceFilter] = useState<'all' | DebrisComplianceLevel>('all');

  // Trajectory toggle (defaults to false so the view isn't cluttered, as requested by user)
  const [showAllTrajectories, setShowAllTrajectories] = useState<boolean>(false);

  // Time simulation state
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Filtering & search
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOperator, setSelectedOperator] = useState<OperatorKey>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredSatellites = useMemo(() => {
    return satellites.filter(sat => {
      const regime = getSatelliteOrbitRegime(sat);
      const matchesRegime = selectedRegimes.has(regime);
      const matchesCategory = selectedCategory === 'all' || sat.category === selectedCategory;
      const matchesOp = matchesOperator(sat, selectedOperator);

      const isDecom = (sat.status || '').toUpperCase().includes('DECOMMISSION') || (sat.status || '').toUpperCase().includes('DEFUNCT');
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'active' && !isDecom) ||
        (selectedStatusFilter === 'decommissioned' && isDecom);

      const debris = assessDebrisCompliance(sat);
      const matchesCompliance =
        selectedComplianceFilter === 'all' ||
        debris.complianceLevel === selectedComplianceFilter;

      const matchesSearch =
        !searchQuery.trim() ||
        sat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sat.noradId.toString().includes(searchQuery.trim());

      return matchesRegime && matchesCategory && matchesOp && matchesStatus && matchesCompliance && matchesSearch;
    });
  }, [satellites, selectedRegimes, selectedCategory, selectedOperator, selectedStatusFilter, selectedComplianceFilter, searchQuery]);

  const handleToggleRegime = useCallback((regime: OrbitRegime) => {
    setSelectedRegimes(prev => {
      const next = new Set(prev);
      if (next.has(regime)) {
        if (next.size > 1) {
          next.delete(regime);
        }
      } else {
        next.add(regime);
      }
      return next;
    });
  }, []);

  const handleSelectAllRegimes = useCallback((selectAll: boolean) => {
    if (selectAll) {
      setSelectedRegimes(new Set<OrbitRegime>(['LEO', 'MEO', 'GEO', 'HEO']));
    } else {
      // Keep at least GEO or LEO
      setSelectedRegimes(new Set<OrbitRegime>(['LEO']));
    }
  }, []);

  const handleSelectSatellite = useCallback((sat: SatelliteMetadata) => {
    setSelectedSatellite(sat);
  }, []);

  const handleSelectCategory = useCallback((category: string) => {
    setSelectedCategory(category);
    // Find satellites belonging to this category
    const matching = satellites.filter(s => category === 'all' || s.category === category);
    if (matching.length > 0) {
      // Automatically focus on the first satellite of this category
      setSelectedSatellite(matching[0]);
    }
  }, [satellites]);

  const handleClosePanels = useCallback(() => {
    setSelectedSatellite(null);
    setCurrentTelemetry(null);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  const handleLoadCelesTrakGroup = useCallback(async (group: CelesTrakGroup) => {
    setIsLoadingCelesTrak(true);
    setLoadingGroupName(group.name);
    try {
      const fetched = await fetchCelesTrakTLEs(group.groupKey, group.category, 75);
      if (fetched.length > 0) {
        setSatellites(prev => {
          const map = new Map<number, SatelliteMetadata>();
          // Preserve our existing enriched catalog satellites
          prev.forEach(s => map.set(s.noradId, s));
          // Add newly fetched satellites
          fetched.forEach(s => {
            if (!map.has(s.noradId)) {
              map.set(s.noradId, s);
            }
          });
          return Array.from(map.values());
        });
      }
    } catch (err) {
      console.error('Error fetching CelesTrak satellites:', err);
    } finally {
      setIsLoadingCelesTrak(false);
      setLoadingGroupName(null);
    }
  }, []);

  // Lightweight background sync for active live space stations & visual targets on startup
  useEffect(() => {
    let isMounted = true;
    const loadStartupFleet = async () => {
      try {
        const startupGroup = CELESTRAK_GROUPS.find(g => g.id === 'stations');
        if (startupGroup) {
          const fetched = await fetchCelesTrakTLEs(startupGroup.groupKey, startupGroup.category, 25);
          if (isMounted && fetched.length > 0) {
            setSatellites(prev => {
              const map = new Map<number, SatelliteMetadata>();
              prev.forEach(s => map.set(s.noradId, s));
              fetched.forEach(s => { if (!map.has(s.noradId)) map.set(s.noradId, s); });
              return Array.from(map.values());
            });
          }
        }
      } catch (err) {
        console.warn('Initial fleet background sync completed with fallback:', err);
      }
    };
    loadStartupFleet();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#0a1628] font-sans text-zinc-100 flex flex-col">
      {/* ── Full-width top navigation bar ── */}
      <TopBar
        satellites={satellites}
        selectedSatellite={selectedSatellite}
        onSelectSatellite={handleSelectSatellite}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        selectedOperator={selectedOperator}
        onChangeOperator={setSelectedOperator}
        selectedRegimes={selectedRegimes}
        onToggleRegime={handleToggleRegime}
        onSelectAllRegimes={handleSelectAllRegimes}
        selectedStatusFilter={selectedStatusFilter}
        onChangeStatusFilter={setSelectedStatusFilter}
        selectedComplianceFilter={selectedComplianceFilter}
        onChangeComplianceFilter={setSelectedComplianceFilter}
        showAllTrajectories={showAllTrajectories}
        onToggleAllTrajectories={setShowAllTrajectories}
        timeSpeed={timeSpeed}
        onChangeTimeSpeed={setTimeSpeed}
        isPaused={isPaused}
        onTogglePause={handleTogglePause}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLoadCelesTrakGroup={handleLoadCelesTrakGroup}
        isLoadingCelesTrak={isLoadingCelesTrak}
        loadingGroupName={loadingGroupName}
      />

      {/* ── Content row: globe + side panels ── */}
      <div className="relative flex-1 flex overflow-hidden min-h-0">
        {/* Main 3D Globe Visualizer */}
        <main className="relative flex-1 h-full w-full">
          <GlobeVisualizer
            satellites={filteredSatellites}
            selectedSatellite={selectedSatellite}
            onSelectSatellite={handleSelectSatellite}
            showAllTrajectories={showAllTrajectories}
            onToggleAllTrajectories={setShowAllTrajectories}
            timeSpeed={timeSpeed}
            isPaused={isPaused}
            onTelemetryUpdate={setCurrentTelemetry}
          />
        </main>

        {/* Two stacked right-side panels (visible when a satellite is selected) */}
        {selectedSatellite && (
          <aside className="w-[430px] lg:w-[460px] xl:w-[490px] h-full p-3 pl-0 flex flex-col gap-3 z-30 transition-all duration-300">
            {/* Top Panel: Satellite info */}
            <div className="flex-1 min-h-[46%] max-h-[54%]">
              <SatelliteInfoPanel
                satellite={selectedSatellite}
                telemetry={currentTelemetry}
                onClose={handleClosePanels}
                showAllTrajectories={showAllTrajectories}
                onToggleAllTrajectories={setShowAllTrajectories}
              />
            </div>

            {/* Bottom Panel: AI Agent */}
            <div className="flex-1 min-h-[46%] max-h-[54%]">
              <SatelliteAgentPanel
                satellite={selectedSatellite}
                telemetry={currentTelemetry}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
