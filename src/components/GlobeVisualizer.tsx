import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { type SatelliteMetadata } from '../data/satellites';
import { assessDebrisCompliance } from '../utils/debrisCompliance';
import {
  computeSatelliteTelemetry,
  computeOrbitTrajectory,
  type SatelliteLiveTelemetry,
  EARTH_RADIUS_UNITS
} from '../utils/orbital';

interface GlobeVisualizerProps {
  satellites: SatelliteMetadata[];
  selectedSatellite: SatelliteMetadata | null;
  onSelectSatellite: (sat: SatelliteMetadata) => void;
  showAllTrajectories: boolean;
  onToggleAllTrajectories: (value: boolean) => void;
  timeSpeed: number;
  isPaused: boolean;
  onTelemetryUpdate?: (telemetry: SatelliteLiveTelemetry | null) => void;
}

interface HoverInfo {
  satellite: SatelliteMetadata;
  telemetry: SatelliteLiveTelemetry | null;
  x: number;
  y: number;
}

export const GlobeVisualizer: React.FC<GlobeVisualizerProps> = ({
  satellites,
  selectedSatellite,
  onSelectSatellite,
  showAllTrajectories,
  timeSpeed,
  isPaused,
  onTelemetryUpdate
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const earthMeshRef = useRef<THREE.Mesh | null>(null);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);

  // Groups and objects
  const satGroupRef = useRef<THREE.Group>(new THREE.Group());
  const trajectoriesGroupRef = useRef<THREE.Group>(new THREE.Group());
  const selectedTrajectoryGroupRef = useRef<THREE.Group>(new THREE.Group());
  const satMeshesRef = useRef<Map<string, { group: THREE.Group; hitSphere: THREE.Mesh; halo: THREE.Sprite; reticleRing: THREE.Mesh }>>(new Map());

  // Simulation time
  const simTimeRef = useRef<Date>(new Date());
  const lastFrameTimeRef = useRef<number>(performance.now());

  // Refs for current props to avoid stale closures in animate loop
  const satellitesRef = useRef(satellites);
  satellitesRef.current = satellites;
  const selectedSatelliteRef = useRef(selectedSatellite);
  selectedSatelliteRef.current = selectedSatellite;
  const showAllTrajectoriesRef = useRef(showAllTrajectories);
  showAllTrajectoriesRef.current = showAllTrajectories;
  const timeSpeedRef = useRef(timeSpeed);
  timeSpeedRef.current = timeSpeed;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  // Track hover satellite id
  const hoveredSatIdRef = useRef<string | null>(null);

  // Helper to create a softer, less glaring point dot texture
  const createPointTexture = (colorHex: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Soft glow — no harsh white center
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 26);
    gradient.addColorStop(0, colorHex + 'cc');     // semi-opaque core in color
    gradient.addColorStop(0.45, colorHex + '88');  // mid falloff
    gradient.addColorStop(0.8, colorHex + '22');   // soft edge
    gradient.addColorStop(1.0, 'transparent');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(32, 32, 26, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  };

  // Helper to build a clean, minimalist point marker for each satellite
  const createSatelliteMesh = (sat: SatelliteMetadata) => {
    const group = new THREE.Group();
    const statusUpper = (sat.status || '').toUpperCase();
    const isDecom = statusUpper.includes('DECOMMISSION') || statusUpper.includes('DEFUNCT');
    // Active satellites: muted radar green; Decommissioned/Debris: distinct warning rose
    const colorHex = !isDecom ? '#3a8c6e' : '#f43f5e';

    // 1. Small solid core dot
    const coreGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex)
    });
    const corePoint = new THREE.Mesh(coreGeo, coreMat);
    group.add(corePoint);

    // 2. Soft glow sprite — smaller than before
    const spriteMat = new THREE.SpriteMaterial({
      map: createPointTexture(colorHex),
      transparent: true,
      depthWrite: false
    });
    const halo = new THREE.Sprite(spriteMat);
    halo.scale.set(0.52, 0.52, 1.0);
    group.add(halo);

    // 3. Technical reticle target ring (clean thin white circle on select)
    const ringGeo = new THREE.RingGeometry(0.22, 0.26, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    const reticleRing = new THREE.Mesh(ringGeo, ringMat);
    reticleRing.name = 'reticleRing';
    group.add(reticleRing);

    // 4. Invisible hit sphere for smooth interaction
    const hitGeo = new THREE.SphereGeometry(0.65, 12, 12);
    const hitMat = new THREE.MeshBasicMaterial({
      visible: false
    });
    const hitSphere = new THREE.Mesh(hitGeo, hitMat);
    hitSphere.userData = { satelliteId: sat.id, satellite: sat };
    group.add(hitSphere);

    return { group, hitSphere, halo, reticleRing };
  };

  // Build orbit lines (subtle, clean vector trajectories)
  const rebuildAllTrajectories = useCallback((date: Date) => {
    trajectoriesGroupRef.current.clear();
    if (!showAllTrajectoriesRef.current) return;

    satellitesRef.current.forEach(sat => {
      const points = computeOrbitTrajectory(sat, date, 120);
      if (points.length < 2) return;

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(0x475569), // Muted dark slate
        transparent: true,
        opacity: 0.25,
        linewidth: 1
      });
      const line = new THREE.Line(geometry, material);
      trajectoriesGroupRef.current.add(line);
    });
  }, []);

  // Build selected satellite trajectory (clean, high-precision solid white path)
  const rebuildSelectedTrajectory = useCallback((date: Date, sat: SatelliteMetadata | null) => {
    selectedTrajectoryGroupRef.current.clear();
    if (!sat) return;

    const points = computeOrbitTrajectory(sat, date, 240);
    if (points.length < 2) return;

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(0xf1f5f9), // Clean crisp white/slate
      transparent: true,
      opacity: 0.85,
      linewidth: 1.5
    });
    const line = new THREE.Line(geometry, material);
    selectedTrajectoryGroupRef.current.add(line);
  }, []);

  // Smooth camera fly-to satellite
  const focusOnSatellite = useCallback((sat: SatelliteMetadata) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const telemetry = computeSatelliteTelemetry(sat, simTimeRef.current);
    if (!telemetry) return;

    const targetPos = telemetry.position3D;
    const currentCamPos = cameraRef.current.position.clone();
    
    // Position camera slightly offset from the satellite looking towards Earth center
    const offsetDir = targetPos.clone().normalize();
    const destinationCamPos = targetPos.clone().add(offsetDir.clone().multiplyScalar(4.5));

    // Smooth lerp animation
    let progress = 0;
    const startCamPos = currentCamPos.clone();
    const startTarget = controlsRef.current.target.clone();

    const animateTransition = () => {
      progress += 0.04;
      if (progress < 1) {
        cameraRef.current?.position.lerpVectors(startCamPos, destinationCamPos, progress);
        controlsRef.current?.target.lerpVectors(startTarget, targetPos, progress);
        controlsRef.current?.update();
        requestAnimationFrame(animateTransition);
      } else {
        cameraRef.current?.position.copy(destinationCamPos);
        controlsRef.current?.target.copy(targetPos);
        controlsRef.current?.update();
      }
    };
    animateTransition();
  }, []);

  // Rebuild satellite meshes whenever the catalog changes
  useEffect(() => {
    if (!sceneRef.current) return;
    satGroupRef.current.clear();
    satMeshesRef.current.clear();
    satellites.forEach(sat => {
      const satMesh = createSatelliteMesh(sat);
      satMeshesRef.current.set(sat.id, satMesh);
      satGroupRef.current.add(satMesh.group);
    });
    rebuildAllTrajectories(simTimeRef.current);
    rebuildSelectedTrajectory(simTimeRef.current, selectedSatellite);
  }, [satellites, rebuildAllTrajectories, rebuildSelectedTrajectory, selectedSatellite]);

  // Update selected satellite trajectory whenever selection changes
  useEffect(() => {
    rebuildSelectedTrajectory(simTimeRef.current, selectedSatellite);
    if (selectedSatellite) {
      focusOnSatellite(selectedSatellite);
    }
  }, [selectedSatellite, rebuildSelectedTrajectory, focusOnSatellite]);

  // Update trajectories when showAllTrajectories changes
  useEffect(() => {
    rebuildAllTrajectories(simTimeRef.current);
  }, [showAllTrajectories, rebuildAllTrajectories]);

  // Initialize Three.js scene
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(22, 14, 25);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10.4;
    controls.maxDistance = 180;
    controls.autoRotate = false;
    controlsRef.current = controls;

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x223344, 0.6);
    scene.add(ambientLight);

    // Directional Sun Light
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    sunLight.position.set(40, 15, 30);
    scene.add(sunLight);

    // Subtle blue fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0x1e3a8a, 0.4);
    fillLight.position.set(-40, -10, -30);
    scene.add(fillLight);

    // Texture Loader
    const textureLoader = new THREE.TextureLoader();

    // 1. Earth Mesh
    const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS, 64, 64);
    const earthDayMap = textureLoader.load('/earth-blue-marble.jpg');
    const earthBumpMap = textureLoader.load('/earth-topology.png');

    const earthMaterial = new THREE.MeshStandardMaterial({
      map: earthDayMap,
      bumpMap: earthBumpMap,
      bumpScale: 0.12,
      roughness: 0.65,
      metalness: 0.1
    });

    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earthMesh);
    earthMeshRef.current = earthMesh;

    // 2. Clouds Layer (proportional thin layer just above Earth surface)
    const cloudsGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS * 1.003, 64, 64);
    const cloudsMap = textureLoader.load('/earth-clouds.png');
    const cloudsMaterial = new THREE.MeshStandardMaterial({
      map: cloudsMap,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
    scene.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // 3. Atmosphere Glow Shader (tightly hugs the true Karman line)
    const atmosphereVertexShader = `
      varying vec3 vNormal;
      varying vec3 vPositionNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const atmosphereFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vPositionNormal;
      void main() {
        float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.6);
        gl_FragColor = vec4(0.18, 0.38, 0.65, 1.0) * intensity * 0.9;
      }
    `;
    const atmosphereGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS * 1.015, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphereMesh);

    // 4. Starfield Background
    const starsCount = 3500;
    const starsGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount * 3; i += 3) {
      const r = 250 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);

      const tint = 0.85 + Math.random() * 0.15;
      starColors[i] = tint;
      starColors[i + 1] = tint * (0.9 + Math.random() * 0.1);
      starColors[i + 2] = 1.0;
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starsMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.85
    });
    const starField = new THREE.Points(starsGeo, starsMat);
    scene.add(starField);

    // Add Groups to Scene
    scene.add(satGroupRef.current);
    scene.add(trajectoriesGroupRef.current);
    scene.add(selectedTrajectoryGroupRef.current);

    // Build Satellite Meshes
    satMeshesRef.current.clear();
    satellitesRef.current.forEach(sat => {
      const satMesh = createSatelliteMesh(sat);
      satMeshesRef.current.set(sat.id, satMesh);
      satGroupRef.current.add(satMesh.group);
    });

    // Initial build of trajectories
    rebuildAllTrajectories(simTimeRef.current);
    rebuildSelectedTrajectory(simTimeRef.current, selectedSatelliteRef.current);

    // Handle Window Resize
    const handleResize = () => {
      if (!mount || !renderer || !camera) return;
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Raycaster for Hover & Selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const getHitObjects = (clientX: number, clientY: number) => {
      const rect = mount.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const hitSpheres: THREE.Mesh[] = [];
      satMeshesRef.current.forEach(item => {
        hitSpheres.push(item.hitSphere);
      });
      return raycaster.intersectObjects(hitSpheres, false);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const intersects = getHitObjects(e.clientX, e.clientY);
      if (intersects.length > 0) {
        const hit = intersects[0].object;
        const sat = hit.userData.satellite as SatelliteMetadata;
        hoveredSatIdRef.current = sat.id;
        mount.style.cursor = 'pointer';

        const telemetry = computeSatelliteTelemetry(sat, simTimeRef.current);
        setHoverInfo({
          satellite: sat,
          telemetry,
          x: e.clientX,
          y: e.clientY
        });
      } else {
        hoveredSatIdRef.current = null;
        mount.style.cursor = 'default';
        setHoverInfo(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      const intersects = getHitObjects(e.clientX, e.clientY);
      if (intersects.length > 0) {
        const sat = intersects[0].object.userData.satellite as SatelliteMetadata;
        onSelectSatellite(sat);
      }
    };

    mount.addEventListener('mousemove', handleMouseMove);
    mount.addEventListener('click', handleClick);

    // Animation Render Loop
    let animationFrameId: number;

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);

      const deltaSeconds = (time - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = time;

      // Advance simulation time
      if (!isPausedRef.current) {
        const simStepMs = deltaSeconds * 1000 * timeSpeedRef.current;
        simTimeRef.current = new Date(simTimeRef.current.getTime() + simStepMs);
      }

      // Rotate clouds slightly
      if (cloudsMeshRef.current) {
        cloudsMeshRef.current.rotation.y += 0.00018;
      }

      // Update positions of all satellites
      let currentSelectedTelemetry: SatelliteLiveTelemetry | null = null;

      satellitesRef.current.forEach(sat => {
        const satObj = satMeshesRef.current.get(sat.id);
        if (!satObj) return;

        const telemetry = computeSatelliteTelemetry(sat, simTimeRef.current);
        if (telemetry) {
          satObj.group.position.copy(telemetry.position3D);

          // Orient satellite to face trajectory or Earth
          satObj.group.lookAt(0, 0, 0);

          // Pulse or highlight if selected or hovered
          const isSelected = selectedSatelliteRef.current?.id === sat.id;
          const isHovered = hoveredSatIdRef.current === sat.id;

          if (isSelected) {
            currentSelectedTelemetry = telemetry;
            satObj.halo.scale.set(2.4, 2.4, 1.0);
            (satObj.reticleRing.material as THREE.MeshBasicMaterial).opacity = 0.85 + Math.sin(time * 0.006) * 0.15;
            satObj.reticleRing.rotation.z += 0.02;
            if (cameraRef.current) satObj.reticleRing.lookAt(cameraRef.current.position);
          } else if (isHovered) {
            satObj.halo.scale.set(1.9, 1.9, 1.0);
            (satObj.reticleRing.material as THREE.MeshBasicMaterial).opacity = 0.5;
            if (cameraRef.current) satObj.reticleRing.lookAt(cameraRef.current.position);
          } else {
            satObj.halo.scale.set(1.3, 1.3, 1.0);
            (satObj.reticleRing.material as THREE.MeshBasicMaterial).opacity = 0;
          }
        }
      });

      if (onTelemetryUpdate && currentSelectedTelemetry) {
        onTelemetryUpdate(currentSelectedTelemetry);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      mount.removeEventListener('mousemove', handleMouseMove);
      mount.removeEventListener('click', handleClick);
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [onSelectSatellite, onTelemetryUpdate, rebuildAllTrajectories, rebuildSelectedTrajectory]);

  // Reset Camera View Helper
  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(22, 14, 25);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      {/* 3D Canvas Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Viewport Controls */}
      <div className="absolute left-6 bottom-6 flex items-center space-x-2 z-10">
        <button
          onClick={handleResetCamera}
          className="px-3 py-1.5 rounded-lg panel-surface text-xs text-zinc-300 hover:text-white transition-all flex items-center space-x-1.5"
          title="Center Camera on Earth"
        >
          <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Overview</span>
        </button>

        <div className="px-3 py-1.5 rounded-lg panel-surface text-xs text-zinc-400 flex items-center space-x-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>SGP4 Orbital Propagator</span>
        </div>
      </div>

      {/* Hover Tooltip Card */}
      {hoverInfo && (() => {
        const assessment = assessDebrisCompliance(hoverInfo.satellite, hoverInfo.telemetry?.altitudeKm);
        return (
          <div
            className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-full mb-3"
            style={{ left: hoverInfo.x, top: hoverInfo.y - 12 }}
          >
            <div className="panel-surface px-3.5 py-2.5 rounded-lg border border-white/10 shadow-xl min-w-[220px] max-w-[320px] animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between space-x-2">
                <span className="font-semibold text-xs text-zinc-100 truncate">{hoverInfo.satellite.name}</span>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: assessment.isActive ? '#22c55e' : '#f43f5e' }}
                />
              </div>

              <div className="text-[11px] text-zinc-400 font-mono mt-0.5 flex items-center justify-between">
                <span>NORAD #{hoverInfo.satellite.noradId}</span>
                <span className="text-[10px] text-zinc-400">{hoverInfo.satellite.country}</span>
              </div>

              {/* Status & Debris Compliance Pill */}
              <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono ${
                  assessment.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {assessment.isActive ? 'Active' : 'Defunct'} • {assessment.ageYears}y in orbit
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono border ${
                  assessment.complianceLevel === 'Compliant'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : assessment.complianceLevel === 'Watchlist'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                }`}>
                  ESA: {assessment.complianceLevel}
                </span>
              </div>

              {hoverInfo.telemetry && (
                <div className="mt-1.5 pt-1.5 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <div className="text-zinc-500 text-[10px]">Altitude</div>
                    <div className="font-medium text-zinc-200 font-mono">{hoverInfo.telemetry.altitudeKm} km</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 text-[10px]">Velocity</div>
                    <div className="font-medium text-zinc-200 font-mono">{hoverInfo.telemetry.velocityKmh.toLocaleString()} km/h</div>
                  </div>
                </div>
              )}
              <div className="mt-1 text-[10px] text-zinc-500 text-center">
                Click to inspect telemetry & ESA debris compliance
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
