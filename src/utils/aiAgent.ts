import type { SatelliteMetadata } from '../data/satellites';
import type { SatelliteLiveTelemetry } from './orbital';
import { assessDebrisCompliance } from './debrisCompliance';

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  timestamp: string;
}

// Built-in intelligent aerospace specialist agent
const ENV_GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

export async function querySatelliteAgent(
  question: string,
  satellite: SatelliteMetadata,
  telemetry: SatelliteLiveTelemetry | null,
  history: ChatMessage[],
  apiKey?: string
): Promise<string> {
  const activeKey = (apiKey || ENV_GEMINI_API_KEY).trim();

  // If a Gemini API Key is available, use the live Gemini aerospace model
  if (activeKey && activeKey.length > 10) {
    try {
      const response = await callGeminiAPI(activeKey, question, satellite, telemetry, history);
      if (response) return response;
    } catch (err) {
      console.warn('Gemini API call failed, falling back to local expert system:', err);
    }
  }

  // High-fidelity knowledge retrieval & conversational response generator
  return generateSpecialistAnswer(question, satellite, telemetry);
}

async function callGeminiAPI(
  apiKey: string,
  question: string,
  sat: SatelliteMetadata,
  telemetry: SatelliteLiveTelemetry | null,
  history: ChatMessage[]
): Promise<string | null> {
  const debris = assessDebrisCompliance(sat, telemetry?.altitudeKm);
  const systemPrompt = `You are ASTRO-AI, a senior aerospace engineer and orbital mechanics specialist.
You are specifically analyzing: ${sat.name} (NORAD Cat ID: ${sat.noradId}).
Satellite Parameters:
- Manufacturer: ${sat.manufacturer}
- Launch Site: ${sat.launchSite}
- Launch Vehicle: ${sat.launchVehicle}
- Launch Date: ${sat.launchDate} (Age: ${debris.ageYears} years, Launch year: ${debris.launchYear})
- Country of Origin: ${sat.country}
- Expected Lifetime: ${sat.expectedLifetime}
- Operational Status: ${sat.status} (${debris.statusLabel})
- Space Debris & ESA Zero Debris Compliance: ${debris.complianceLevel} (${debris.badgeLabel})
- ESA Zero Debris Evaluation: ${debris.esaEvaluation.status} - ${debris.esaEvaluation.assessment}
- IADC / Federation Debris Evaluation: ${debris.federationEvaluation.status} - ${debris.federationEvaluation.assessment}
- Collision Avoidance Capability: ${debris.collisionAvoidance.capable ? 'Active' : 'None (Ballistic)'} (${debris.collisionAvoidance.system})
- End-of-Life Disposal Plan: ${debris.disposalPlan.strategy}
- Passivation Plan: ${debris.disposalPlan.passivation}
- Estimated Orbital Lifetime: ${debris.disposalPlan.estimatedOrbitLifetime}
- Mission Objective: ${sat.goal}
- Propulsion: ${sat.technicalSpecs.hasPropulsion ? 'Yes - ' + sat.technicalSpecs.propulsionType + ' (' + sat.technicalSpecs.propulsionDetails + ')' : 'No active propulsion'}
- Onboard Hardware: ${sat.technicalSpecs.hardwareOnboard.join(', ')}
- Dry / Launch Mass: ${sat.technicalSpecs.dryMassKg} kg / ${sat.technicalSpecs.launchMassKg} kg
- Power System: ${sat.technicalSpecs.powerSystem} (${sat.technicalSpecs.solarPowerWatts} W)
- Communications: ${sat.technicalSpecs.communicationBands.join(', ')}
- Computers & Avionics: ${sat.technicalSpecs.computersAndAvionics}
${telemetry ? `- Real-Time Telemetry: Altitude: ${telemetry.altitudeKm} km, Velocity: ${telemetry.velocityKmh} km/h, Period: ${telemetry.periodMinutes} min, Inclination: ${telemetry.inclinationDeg}°, Subsatellite Lat/Lon: ${telemetry.latitude.toFixed(2)}°, ${telemetry.longitude.toFixed(2)}°` : ''}

Respond in concise, clear, technical, professional English or Portuguese if asked in Portuguese. Format with clean bullet points or paragraphs.`;

  const contents = [
    ...history.slice(-4).map(msg => ({
      role: msg.sender === 'agent' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    })),
    {
      role: 'user',
      parts: [{ text: question }]
    }
  ];

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: { temperature: 0.7, maxOutputTokens: 1000 }
    })
  });

  if (!res.ok) {
    throw new Error(`Gemini API error status: ${res.status}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text || null;
}

function generateSpecialistAnswer(
  q: string,
  sat: SatelliteMetadata,
  telemetry: SatelliteLiveTelemetry | null
): string {
  const query = q.toLowerCase().trim();
  const debris = assessDebrisCompliance(sat, telemetry?.altitudeKm);

  // 0. Space Debris, ESA Zero Debris, Federation & Lifespan questions
  if (
    query.includes('debris') ||
    query.includes('lixo') ||
    query.includes('esa') ||
    query.includes('federac') ||
    query.includes('federation') ||
    query.includes('iadc') ||
    query.includes('compliance') ||
    query.includes('deorbit') ||
    query.includes('descarte') ||
    query.includes('kessler') ||
    query.includes('passivat') ||
    query.includes('graveyard') ||
    query.includes('cemiterio') ||
    query.includes('ativo') ||
    query.includes('active') ||
    query.includes('anos') ||
    query.includes('years')
  ) {
    return `🛡️ **Space Debris & ESA Zero Debris Assessment (${sat.name})**:

• **Operational State:** **${debris.statusLabel}**
• **Orbital Age:** **${debris.ageYears} years** (Launched in **${debris.launchYear}**)
• **Overall Debris Rating:** **${debris.complianceLevel.toUpperCase()}** (${debris.badgeLabel})

📋 **Regulatory Compliance Breakdown:**
• **ESA Zero Debris Charter / Policy:**
  - Standard: ${debris.esaEvaluation.ruleName}
  - Status: **${debris.esaEvaluation.status.toUpperCase()}**
  - Finding: ${debris.esaEvaluation.assessment}

• **International Federation (IADC / FCC Regulations):**
  - Standard: ${debris.federationEvaluation.framework}
  - Status: **${debris.federationEvaluation.status.toUpperCase()}**
  - Finding: ${debris.federationEvaluation.assessment}

🛰️ **Mitigation & Disposal Architecture:**
• **Collision Avoidance Capability:** ${debris.collisionAvoidance.capable ? 'Active maneuvering thrusters available' : 'None (Ballistic / Uncontrolled)'}
• **End-of-Life Disposal Strategy:** ${debris.disposalPlan.strategy}
• **Passivation Plan:** ${debris.disposalPlan.passivation}
• **Estimated Orbital Lifetime:** ${debris.disposalPlan.estimatedOrbitLifetime}

⚠️ **Risk Summary:** ${debris.riskSummary}`;
  }

  // 1. Propulsion questions
  if (query.includes('propuls') || query.includes('engine') || query.includes('thruster') || query.includes('fuel') || query.includes('reboost') || query.includes('burn')) {
    if (sat.technicalSpecs.hasPropulsion) {
      return `🛰️ **Propulsion Subsystem (${sat.name})**:

• **Active Propulsion:** Yes, equipped with active flight thrusters.
• **Thruster Type:** ${sat.technicalSpecs.propulsionType}
• **Technical Details:** ${sat.technicalSpecs.propulsionDetails}
• **Fuel & Mass Budget:** Sized for launch mass of ${sat.technicalSpecs.launchMassKg.toLocaleString()} kg (dry mass: ${sat.technicalSpecs.dryMassKg.toLocaleString()} kg).

This subsystem is critical for station-keeping, drag compensation against the thermosphere, collision avoidance maneuvers, and eventual deorbit operations.`;
    } else {
      return `🛰️ **Propulsion Subsystem (${sat.name})**:

• **Active Propulsion:** **No.** The spacecraft has no chemical rocket engines or onboard propellant tanks.
• **Attitude & Pointing Control:** ${sat.technicalSpecs.propulsionDetails}
• **Maneuver Mechanism:** It relies entirely on 4 internal reaction wheel assemblies (RWAs) and magnetic torque rods that couple with Earth's geomagnetic field to dump angular momentum without releasing exhaust gases that could fog sensitive optical mirrors.`;
    }
  }

  // 2. Hardware and instruments onboard
  if (query.includes('hardware') || query.includes('instrument') || query.includes('sensor') || query.includes('camera') || query.includes('payload') || query.includes('equipment')) {
    const list = sat.technicalSpecs.hardwareOnboard.map(item => `  • **${item}**`).join('\n');
    return `🔬 **Onboard Payload & Scientific Instrumentation (${sat.name})**:

${list}

• **Avionics & Flight Computing:**
  ${sat.technicalSpecs.computersAndAvionics}

• **Power Generation:** ${sat.technicalSpecs.powerSystem} (Capacity: ~${sat.technicalSpecs.solarPowerWatts.toLocaleString()} W).`;
  }

  // 3. Telemetry, altitude, velocity, orbit
  if (query.includes('altitude') || query.includes('speed') || query.includes('velocity') || query.includes('orbit') || query.includes('fast') || query.includes('location') || query.includes('where is')) {
    if (telemetry) {
      return `📡 **Live Telemetry & Ephemeris (${sat.name})**:

• **Current Altitude:** ${telemetry.altitudeKm.toLocaleString()} km above Earth's reference geoid.
• **Orbital Velocity:** ${telemetry.velocityKmh.toLocaleString()} km/h (~${(telemetry.velocityKmh / 3600).toFixed(2)} km/s).
• **Orbital Period:** One full revolution every **${telemetry.periodMinutes} minutes** (~${(1440 / telemetry.periodMinutes).toFixed(1)} orbits per day).
• **Orbital Inclination:** ${telemetry.inclinationDeg}° relative to the equatorial plane.
• **Subsatellite Coordinates:** Latitude ${telemetry.latitude.toFixed(2)}°, Longitude ${telemetry.longitude.toFixed(2)}°.

At this velocity, the satellite traverses roughly 1 kilometer every 0.13 seconds.`;
    }
    return `📡 ${sat.name} is tracking along its designated nominal orbit, completing multiple revolutions per day.`;
  }

  // 4. Mission objective / Goal / History
  if (query.includes('mission') || query.includes('goal') || query.includes('objective') || query.includes('purpose') || query.includes('what does it do')) {
    return `🎯 **Mission Objective (${sat.name})**:

${sat.goal}

• **Lead Agency / Operator:** ${sat.country}
• **Prime Contractor:** ${sat.manufacturer}
• **Operational Status:** ${sat.status}`;
  }

  // 5. Launch, rocket, manufacturer, age, lifetime
  if (query.includes('manufacturer') || query.includes('launch') || query.includes('rocket') || query.includes('built') || query.includes('age') || query.includes('lifetime') || query.includes('when was')) {
    return `🚀 **Manufacturing & Launch Dossier (${sat.name})**:

• **Prime Contractor:** ${sat.manufacturer}
• **Country of Origin:** ${sat.country} (${sat.countryCode})
• **Launch Complex:** ${sat.launchSite}
• **Launch Vehicle:** ${sat.launchVehicle}
• **Launch Date:** ${sat.launchDate}
• **Operational Age:** ${sat.ageYears} years in orbit
• **Expected Mission Life:** ${sat.expectedLifetime}
• **Launch Mass:** ${sat.technicalSpecs.launchMassKg.toLocaleString()} kg`;
  }

  // 6. Communications, bands, frequencies
  if (query.includes('comm') || query.includes('band') || query.includes('antenna') || query.includes('frequency') || query.includes('downlink') || query.includes('telemetry')) {
    return `📶 **Communications Architecture (${sat.name})**:

• **Radio Frequency Bands:** ${sat.technicalSpecs.communicationBands.join(', ')}
• **Flight Data Architecture:** ${sat.technicalSpecs.computersAndAvionics}
• **Electrical Budget:** ${sat.technicalSpecs.solarPowerWatts.toLocaleString()} W provided by ${sat.technicalSpecs.powerSystem}.

RF links support TT&C (tracking, telemetry, and commanding) and wideband downlink for mission imagery and telemetry.`;
  }

  // 7. General overview
  return `Telemetry and engineering systems active for **${sat.name}**.

• **Mission:** ${sat.goal}
• **Prime Contractor:** ${sat.manufacturer} (${sat.country})
• **Launched:** ${sat.launchDate} via ${sat.launchVehicle} from ${sat.launchSite}
• **Propulsion:** ${sat.technicalSpecs.hasPropulsion ? sat.technicalSpecs.propulsionType : 'Passive (reaction wheels)'}
${telemetry ? `• **Current Altitude:** ${telemetry.altitudeKm} km at ${telemetry.velocityKmh.toLocaleString()} km/h.` : ''}

You can ask regarding the **propulsion system**, **onboard instrumentation**, **current orbital ephemeris**, or **mission history**.`;
}
