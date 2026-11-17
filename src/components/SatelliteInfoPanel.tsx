import React from 'react';
import {
  type SatelliteMetadata,
  CATEGORY_LABELS,
  CATEGORY_COLORS
} from '../data/satellites';
import type { SatelliteLiveTelemetry } from '../utils/orbital';
import { assessDebrisCompliance } from '../utils/debrisCompliance';
import {
  Building2,
  Rocket,
  Globe2,
  Calendar,
  Compass,
  Cpu,
  Zap,
  Radio,
  Flame,
  ShieldCheck,
  ShieldAlert,
  X,
  Eye,
  EyeOff,
  Orbit,
  Hourglass,
  Activity
} from 'lucide-react';

interface SatelliteInfoPanelProps {
  satellite: SatelliteMetadata;
  telemetry: SatelliteLiveTelemetry | null;
  onClose: () => void;
  showAllTrajectories: boolean;
  onToggleAllTrajectories: (value: boolean) => void;
}

export const SatelliteInfoPanel: React.FC<SatelliteInfoPanelProps> = ({
  satellite,
  telemetry,
  onClose,
  showAllTrajectories,
  onToggleAllTrajectories
}) => {
  const categoryColor = CATEGORY_COLORS[satellite.category] || '#22c55e';

  const approxAltitude = telemetry?.altitudeKm || 450;
  const debrisAssessment = assessDebrisCompliance(satellite, approxAltitude);
  const orbitRegime =
    approxAltitude < 2000
      ? { code: 'LEO', label: 'Low Earth Orbit (LEO)', text: `LEO (${approxAltitude.toLocaleString()} km)` }
      : approxAltitude < 35000
      ? { code: 'MEO', label: 'Medium Earth Orbit (MEO)', text: `MEO (${approxAltitude.toLocaleString()} km)` }
      : approxAltitude <= 36500
      ? { code: 'GEO', label: 'Geostationary Orbit (GEO)', text: `GEO (${approxAltitude.toLocaleString()} km)` }
      : { code: 'HEO', label: 'Highly Elliptical / Lagrange', text: `HEO / Deep Space (${approxAltitude.toLocaleString()} km)` };

  return (
    <div className="flex flex-col h-full panel-surface rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-3.5 pb-2.5 border-b border-white/10 flex items-start justify-between bg-[#060f2a]/60">
        <div>
          <div className="flex items-center space-x-2">
            <span
              className="px-2 py-0.5 text-[10px] font-medium rounded text-slate-200 border border-white/15 bg-[#0d1d4a]/80 uppercase tracking-wider"
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
                style={{ backgroundColor: categoryColor }}
              />
              {CATEGORY_LABELS[satellite.category]}
            </span>
            <span className="text-[11px] font-mono text-slate-400">NORAD #{satellite.noradId}</span>
            <span className="flex items-center space-x-1 text-[10px] text-slate-300 bg-[#0d1d4a]/70 px-2 py-0.5 rounded border border-white/10">
              <span className={`w-1.5 h-1.5 rounded-full ${debrisAssessment.isActive ? 'bg-emerald-400' : 'bg-rose-500'}`} />
              <span>{satellite.status.toUpperCase()}</span>
            </span>
            <span
              className={`px-1.5 py-0.5 text-[9.5px] font-mono font-medium rounded border ${
                debrisAssessment.complianceLevel === 'Compliant'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : debrisAssessment.complianceLevel === 'Watchlist'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
              }`}
              title="ESA Zero Debris Charter & IADC Debris Compliance Rating"
            >
              ESA: {debrisAssessment.complianceLevel.toUpperCase()}
            </span>
          </div>
          <h2 className="text-base font-semibold text-slate-100 mt-1 tracking-tight">{satellite.name}</h2>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-white/5 transition-colors"
          title="Close panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Trajectory Toggle & Live Quick Telemetry */}
      <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-3 bg-[#060f2a]/30">
        <button
          onClick={() => onToggleAllTrajectories(!showAllTrajectories)}
          className={`flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
            showAllTrajectories
              ? 'bg-[#0d1d4a] text-white border border-blue-800/60'
              : 'bg-[#0a1735]/60 text-slate-400 border border-blue-900/40 hover:text-slate-200 hover:bg-[#0d1d4a]/80'
          }`}
          title="Toggle all orbital trajectory lines"
        >
          {showAllTrajectories ? (
            <>
              <Eye className="w-3.5 h-3.5 text-zinc-200" />
              <span>Orbits: <b>Visible</b></span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
              <span>Orbits: <b>Focused</b></span>
            </>
          )}
        </button>

        {/* Live telemetry values */}
        {telemetry && (
          <div className="flex items-center space-x-3.5 text-xs font-mono">
            <div>
              <span className="text-zinc-500 text-[9px] block tracking-wide">ALTITUDE</span>
              <span className="text-zinc-200 font-semibold">{telemetry.altitudeKm} km</span>
            </div>
            <div>
              <span className="text-zinc-500 text-[9px] block tracking-wide">VELOCITY</span>
              <span className="text-zinc-200 font-semibold">{telemetry.velocityKmh.toLocaleString()} km/h</span>
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Information Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {/* General Overview Grid */}
        <div className="grid grid-cols-2 gap-2">
          {/* Manufacturer */}
          <div className="p-2.5 rounded-lg panel-card">
            <div className="flex items-center space-x-1.5 text-zinc-400 mb-1">
              <Building2 className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[11px]">Manufacturer</span>
            </div>
            <div className="text-zinc-200 font-medium">{satellite.manufacturer}</div>
          </div>

          {/* Country */}
          <div className="p-2.5 rounded-lg panel-card">
            <div className="flex items-center space-x-1.5 text-zinc-400 mb-1">
              <Globe2 className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[11px]">Country of Origin</span>
            </div>
            <div className="text-zinc-200 font-medium flex items-center space-x-1.5">
              <span>{satellite.country}</span>
              <span className="text-[10px] bg-[#0a1735] text-slate-400 px-1 rounded font-mono border border-blue-900/30">
                {satellite.countryCode}
              </span>
            </div>
          </div>

          {/* Launch Site & Rocket */}
          <div className="p-2.5 rounded-lg panel-card col-span-2">
            <div className="flex items-center space-x-1.5 text-zinc-400 mb-1">
              <Rocket className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[11px]">Launch Site & Vehicle</span>
            </div>
            <div className="text-zinc-200 font-medium">{satellite.launchSite}</div>
            <div className="text-zinc-400 text-[11px] mt-0.5">Rocket: {satellite.launchVehicle} • {satellite.launchDate}</div>
          </div>

          {/* Orbit Regime & Altitude (requested by user: right after launch site) */}
          <div className="p-2.5 rounded-lg panel-card col-span-2">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center space-x-1.5 text-zinc-400">
                <Orbit className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-[11px]">Orbital Regime</span>
              </div>
              <span className="text-[10px] bg-[#0a1735] text-slate-300 font-mono px-1.5 py-0.2 rounded border border-blue-900/30">
                {orbitRegime.code}
              </span>
            </div>
            <div className="text-zinc-100 font-medium font-mono text-xs">
              {orbitRegime.text}
            </div>
            <div className="text-zinc-400 text-[11px] mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>Class: {orbitRegime.label}</span>
              {telemetry && <span>• Inclination: {telemetry.inclinationDeg}°</span>}
              {telemetry && <span>• Period: {telemetry.periodMinutes} min</span>}
            </div>
          </div>

          {/* Age & Lifetime */}
          <div className="p-2.5 rounded-lg panel-card col-span-2">
            <div className="flex items-center space-x-1.5 text-zinc-400 mb-1">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[11px]">Age & Expected Lifetime</span>
            </div>
            <div className="flex items-center justify-between text-zinc-200">
              <span><b>{debrisAssessment.ageYears} years</b> on orbit ({debrisAssessment.launchYear})</span>
              <span className="text-zinc-400 text-[11px]">Launched {satellite.launchDate}</span>
            </div>
            <div className="text-zinc-400 text-[11px] mt-1 bg-[#060f2a]/60 p-1.5 rounded border border-blue-900/20">
              Design Lifetime: {satellite.expectedLifetime}
            </div>
          </div>
        </div>

        {/* Space Debris & ESA Zero Debris / Federation Compliance Section */}
        <div className="p-3 rounded-lg panel-card space-y-2.5 border border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <div className="flex items-center space-x-1.5 text-zinc-200 font-semibold text-xs">
              <ShieldAlert className={`w-3.5 h-3.5 ${
                debrisAssessment.complianceLevel === 'Compliant'
                  ? 'text-emerald-400'
                  : debrisAssessment.complianceLevel === 'Watchlist'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`} />
              <span>Space Debris & ESA / IADC Compliance</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
              debrisAssessment.complianceLevel === 'Compliant'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : debrisAssessment.complianceLevel === 'Watchlist'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
            }`}>
              {debrisAssessment.complianceLevel.toUpperCase()}
            </span>
          </div>

          {/* Operational State & Age */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-[#060f2a]/60 p-2 rounded border border-blue-900/20">
              <div className="text-slate-400 text-[10px] flex items-center space-x-1">
                <Activity className="w-3 h-3 text-slate-400" />
                <span>Operational State</span>
              </div>
              <div className="font-medium text-slate-200 mt-0.5 flex items-center space-x-1.5">
                <span className={`w-2 h-2 rounded-full ${debrisAssessment.isActive ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                <span>{debrisAssessment.statusLabel}</span>
              </div>
            </div>

            <div className="bg-[#060f2a]/60 p-2 rounded border border-blue-900/20">
              <div className="text-slate-400 text-[10px] flex items-center space-x-1">
                <Hourglass className="w-3 h-3 text-slate-400" />
                <span>Orbital Age</span>
              </div>
              <div className="font-medium text-slate-200 mt-0.5 font-mono">
                {debrisAssessment.ageYears} yrs <span className="text-[10px] text-slate-400 font-sans">({debrisAssessment.launchYear})</span>
              </div>
            </div>
          </div>

          {/* ESA Zero Debris Charter Rule */}
          <div className="p-2 rounded bg-[#060f2a]/40 border border-blue-900/20 text-[11px] space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-200 text-[10.5px]">
                {debrisAssessment.esaEvaluation.ruleName}
              </span>
              <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-mono font-semibold ${
                debrisAssessment.esaEvaluation.status === 'Pass'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : debrisAssessment.esaEvaluation.status === 'Warning'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}>
                {debrisAssessment.esaEvaluation.status.toUpperCase()}
              </span>
            </div>
            <div className="text-[10.5px] text-slate-300 leading-normal">
              {debrisAssessment.esaEvaluation.assessment}
            </div>
          </div>

          {/* Federation / IADC 25-Yr & FCC Rule */}
          <div className="p-2 rounded bg-[#060f2a]/40 border border-blue-900/20 text-[11px] space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-200 text-[10.5px]">
                {debrisAssessment.federationEvaluation.framework}
              </span>
              <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-mono font-semibold ${
                debrisAssessment.federationEvaluation.status === 'Pass'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : debrisAssessment.federationEvaluation.status === 'Warning'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}>
                {debrisAssessment.federationEvaluation.status.toUpperCase()}
              </span>
            </div>
            <div className="text-[10.5px] text-slate-300 leading-normal">
              {debrisAssessment.federationEvaluation.assessment}
            </div>
          </div>

          {/* Mitigation Details */}
          <div className="grid grid-cols-2 gap-2 text-[10.5px] pt-0.5">
            <div className="bg-[#060f2a]/50 p-2 rounded border border-blue-900/15">
              <div className="text-slate-400 text-[10px]">Collision Avoidance</div>
              <div className="font-medium text-slate-200 mt-0.5">
                {debrisAssessment.collisionAvoidance.capable ? 'Active Maneuvering' : 'None (Ballistic)'}
              </div>
            </div>

            <div className="bg-[#060f2a]/50 p-2 rounded border border-blue-900/15">
              <div className="text-slate-400 text-[10px]">Estimated Lifetime</div>
              <div className="font-medium text-slate-200 mt-0.5">
                {debrisAssessment.disposalPlan.estimatedOrbitLifetime}
              </div>
            </div>

            <div className="bg-[#060f2a]/50 p-2 rounded border border-blue-900/15 col-span-2">
              <div className="text-slate-400 text-[10px]">Disposal & Passivation Plan</div>
              <div className="text-slate-300 mt-0.5 text-[10px] leading-relaxed">
                {debrisAssessment.disposalPlan.strategy} • {debrisAssessment.disposalPlan.passivation}
              </div>
            </div>
          </div>
        </div>

        {/* Mission Goal */}
        <div className="p-3 rounded-lg panel-card">
          <div className="flex items-center space-x-1.5 text-zinc-400 mb-1.5">
            <Compass className="w-3.5 h-3.5 text-zinc-400" />
            <span className="font-medium text-[11px]">Mission & Objectives</span>
          </div>
          <p className="text-zinc-300 leading-relaxed text-[11.5px]">
            {satellite.goal}
          </p>
        </div>

        {/* Technical Specifications */}
        <div className="p-3 rounded-lg panel-card space-y-3">
          <div className="flex items-center space-x-1.5 text-zinc-200 font-semibold text-xs border-b border-white/10 pb-1.5">
            <Cpu className="w-3.5 h-3.5 text-zinc-400" />
            <span>Technical Specifications</span>
          </div>

          {/* Propulsion System */}
          <div className="p-2 rounded bg-[#060f2a]/50 border border-blue-900/20">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center space-x-1.5 text-zinc-300 font-medium">
                <Flame className="w-3.5 h-3.5 text-zinc-400" />
                <span>Propulsion System</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  satellite.technicalSpecs.hasPropulsion
                    ? 'bg-[#0d1d4a] text-slate-200 border border-blue-800/50'
                    : 'bg-[#080f28] text-slate-500 border border-blue-900/30'
                }`}
              >
                {satellite.technicalSpecs.hasPropulsion ? 'YES (Active)' : 'NO (Passive)'}
              </span>
            </div>
            <div className="text-[11px] text-zinc-200 font-medium mt-0.5">
              {satellite.technicalSpecs.propulsionType}
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {satellite.technicalSpecs.propulsionDetails}
            </div>
          </div>

          {/* Onboard Hardware */}
          <div>
            <div className="text-zinc-400 text-[11px] font-medium mb-1.5 flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
              <span>Onboard Payload & Hardware:</span>
            </div>
            <ul className="space-y-1">
              {satellite.technicalSpecs.hardwareOnboard.map((item, idx) => (
                <li key={idx} className="flex items-start space-x-1.5 text-[11px] text-zinc-300 bg-[#060f2a]/50 px-2 py-1 rounded border border-blue-900/15">
                  <span className="text-zinc-500">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mass, Power, Comms */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
            <div className="bg-black/20 p-2 rounded">
              <div className="text-zinc-500 text-[10px]">Launch / Dry Mass</div>
              <div className="text-zinc-200 font-medium">
                {satellite.technicalSpecs.launchMassKg.toLocaleString()} kg / {satellite.technicalSpecs.dryMassKg.toLocaleString()} kg
              </div>
            </div>

            <div className="bg-black/20 p-2 rounded">
              <div className="text-zinc-500 text-[10px] flex items-center space-x-1">
                <Zap className="w-3 h-3 text-zinc-400" />
                <span>Electrical Power</span>
              </div>
              <div className="text-zinc-200 font-medium">
                ~{satellite.technicalSpecs.solarPowerWatts.toLocaleString()} W
              </div>
            </div>

            <div className="bg-black/20 p-2 rounded col-span-2">
              <div className="text-zinc-500 text-[10px] flex items-center space-x-1">
                <Radio className="w-3 h-3 text-zinc-400" />
                <span>RF & Communication Bands</span>
              </div>
              <div className="text-zinc-200 font-medium">
                {satellite.technicalSpecs.communicationBands.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
