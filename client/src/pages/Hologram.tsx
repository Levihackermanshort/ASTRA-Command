import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Crosshair,
  Gauge,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Satellite,
  ScanLine,
  Sparkles,
  Waves,
} from 'lucide-react';

type PlanetClass = 'star' | 'terrestrial' | 'gas_giant' | 'ice_giant';
type PlanetStatus = 'PRIMARY' | 'NOMINAL' | 'TRACKING' | 'DEEP SCAN';

interface Planet {
  name: string;
  size: number;
  orbit: number;
  speed: number;
  color: string;
  glow: string;
  type: PlanetClass;
  status: PlanetStatus;
  mission: string;
  details: string;
  signal: number;
  thermal: number;
  massIndex: number;
  eccentricity: number;
  inclination: number;
}

type PhysicsState = {
  angle: number;
  angularVelocity: number;
  eccentricity: number;
  inclination: number;
  semiMajorAxis: number;
};

const PLANETS: Planet[] = [
  {
    name: 'Sun',
    size: 2.4,
    orbit: 0,
    speed: 0,
    color: '#fbbf24',
    glow: '#f59e0b',
    type: 'star',
    status: 'PRIMARY',
    mission: 'Helios energy anchor',
    details: 'G-type main sequence star. Hologram origin, light cone reference, solar wind source.',
    signal: 100,
    thermal: 99,
    massIndex: 100,
    eccentricity: 0,
    inclination: 0,
  },
  {
    name: 'Mercury',
    size: 0.46,
    orbit: 4.8,
    speed: 0.52,
    color: '#9ca3af',
    glow: '#94a3b8',
    type: 'terrestrial',
    status: 'TRACKING',
    mission: 'Terminator line survey',
    details: 'High-density crater mapping and solar flux sampling along the dawn terminator.',
    signal: 71,
    thermal: 86,
    massIndex: 18,
    eccentricity: 0.21,
    inclination: 7,
  },
  {
    name: 'Venus',
    size: 0.86,
    orbit: 7.1,
    speed: 0.34,
    color: '#f59e0b',
    glow: '#facc15',
    type: 'terrestrial',
    status: 'DEEP SCAN',
    mission: 'Atmospheric pressure sweep',
    details: 'Dense atmospheric lidar returns. Cloud deck chemistry is under continuous analysis.',
    signal: 84,
    thermal: 94,
    massIndex: 44,
    eccentricity: 0.01,
    inclination: 3.4,
  },
  {
    name: 'Earth',
    size: 0.94,
    orbit: 9.6,
    speed: 0.26,
    color: '#38bdf8',
    glow: '#22d3ee',
    type: 'terrestrial',
    status: 'NOMINAL',
    mission: 'Command relay origin',
    details: 'Primary human command world. DSN relay, crew uplink, and telemetry aggregation online.',
    signal: 98,
    thermal: 42,
    massIndex: 50,
    eccentricity: 0.02,
    inclination: 0,
  },
  {
    name: 'Mars',
    size: 0.62,
    orbit: 12,
    speed: 0.18,
    color: '#f97316',
    glow: '#fb7185',
    type: 'terrestrial',
    status: 'TRACKING',
    mission: 'Surface asset mesh',
    details: 'Orbital relay sweep over polar ice, dust-front boundaries, and rover telemetry windows.',
    signal: 87,
    thermal: 36,
    massIndex: 32,
    eccentricity: 0.09,
    inclination: 1.9,
  },
  {
    name: 'Jupiter',
    size: 1.68,
    orbit: 16.2,
    speed: 0.08,
    color: '#d97706',
    glow: '#fbbf24',
    type: 'gas_giant',
    status: 'DEEP SCAN',
    mission: 'Magnetosphere watch',
    details: 'Radiation belt and storm-band monitoring. Great Red Spot vector map is stable.',
    signal: 76,
    thermal: 59,
    massIndex: 95,
    eccentricity: 0.05,
    inclination: 1.3,
  },
  {
    name: 'Saturn',
    size: 1.42,
    orbit: 20.4,
    speed: 0.052,
    color: '#fde68a',
    glow: '#f59e0b',
    type: 'gas_giant',
    status: 'TRACKING',
    mission: 'Ring-plane occultation',
    details: 'Ring density profiling and moonlet tracking through low-angle occultation passes.',
    signal: 69,
    thermal: 48,
    massIndex: 82,
    eccentricity: 0.06,
    inclination: 2.5,
  },
  {
    name: 'Uranus',
    size: 1.02,
    orbit: 24.2,
    speed: 0.032,
    color: '#67e8f9',
    glow: '#2dd4bf',
    type: 'ice_giant',
    status: 'NOMINAL',
    mission: 'Axial anomaly model',
    details: 'Ice giant field geometry, tilted rotation analysis, and faint ring sweep active.',
    signal: 61,
    thermal: 32,
    massIndex: 70,
    eccentricity: 0.05,
    inclination: 0.8,
  },
  {
    name: 'Neptune',
    size: 1,
    orbit: 27.5,
    speed: 0.02,
    color: '#2563eb',
    glow: '#60a5fa',
    type: 'ice_giant',
    status: 'DEEP SCAN',
    mission: 'Outer wind corridor',
    details: 'High-velocity atmospheric streams and deep-space relay timing are under observation.',
    signal: 54,
    thermal: 29,
    massIndex: 68,
    eccentricity: 0.01,
    inclination: 1.8,
  },
];

const INITIAL_PLANET = PLANETS.find(planet => planet.name === 'Earth') ?? PLANETS[0];
const GRAVITATIONAL_PARAMETER = 78;

function computeOrbitalVelocity(planet: Planet, gravityScale: number) {
  if (planet.orbit <= 0) return 0;
  return Math.sqrt((GRAVITATIONAL_PARAMETER * gravityScale) / planet.orbit);
}

function getPhysicsPosition(state: PhysicsState) {
  const radius =
    (state.semiMajorAxis * (1 - state.eccentricity ** 2)) /
    (1 + state.eccentricity * Math.cos(state.angle));
  const inclination = THREE.MathUtils.degToRad(state.inclination);
  const x = Math.cos(state.angle) * radius;
  const zFlat = Math.sin(state.angle) * radius;
  const y = Math.sin(inclination) * zFlat;
  const z = Math.cos(inclination) * zFlat;
  return new THREE.Vector3(x, y, z);
}

function createTexture(planet: Planet) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, planet.color);
  gradient.addColorStop(0.45, '#020617');
  gradient.addColorStop(1, planet.glow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 3) {
    const wave = Math.sin(y * 0.06) * 18;
    ctx.strokeStyle = y % 12 === 0 ? `${planet.glow}88` : `${planet.color}38`;
    ctx.lineWidth = planet.type === 'gas_giant' ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(0, y + wave);
    for (let x = 0; x < canvas.width; x += 24) {
      ctx.lineTo(x, y + Math.sin(x * 0.025 + y * 0.07) * 12 + wave);
    }
    ctx.stroke();
  }

  if (planet.type === 'terrestrial') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 120; i += 1) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        Math.random() * 5 + 1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeLabel(text: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.font = '700 42px Inter, Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.fillText(text.toUpperCase(), 18, 72);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
  ctx.font = '500 22px Inter, Arial, sans-serif';
  ctx.fillText('LOCKED TARGET', 20, 105);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.8, 1.2, 1);
  return sprite;
}

function createOrbit(planet: Planet, color = '#22d3ee') {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 240; i += 1) {
    const angle = (i / 240) * Math.PI * 2;
    points.push(
      getPhysicsPosition({
        angle,
        angularVelocity: 0,
        eccentricity: planet.eccentricity,
        inclination: planet.inclination,
        semiMajorAxis: planet.orbit,
      })
    );
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.28,
  });
  return new THREE.LineLoop(geometry, material);
}

function createPlanetMesh(planet: Planet) {
  const texture = createTexture(planet);
  const geometry = new THREE.SphereGeometry(planet.size, planet.type === 'gas_giant' ? 96 : 72, 48);
  const material = new THREE.MeshStandardMaterial({
    color: planet.color,
    map: texture ?? undefined,
    emissive: planet.glow,
    emissiveIntensity: planet.type === 'star' ? 1.4 : 0.22,
    roughness: 0.58,
    metalness: planet.type === 'ice_giant' ? 0.28 : 0.08,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData = planet;

  if (planet.type !== 'star') {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(planet.size * 1.16, 48, 32),
      new THREE.MeshBasicMaterial({
        color: planet.glow,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
      })
    );
    mesh.add(shell);
  }

  if (planet.name === 'Saturn') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(planet.size * 1.42, planet.size * 2.28, 128),
      new THREE.MeshBasicMaterial({
        color: '#fde68a',
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = Math.PI / 2.8;
    mesh.add(ring);
  }

  return mesh;
}

function fallbackPlanetStyle(planet: Planet, index: number) {
  const orbitSize = 100 + index * 54;
  const bodySize = Math.max(12, planet.size * 22);
  return { orbitSize, bodySize };
}

export default function Hologram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const labelsRef = useRef<Map<string, THREE.Sprite>>(new Map());
  const physicsRef = useRef<Map<string, PhysicsState>>(new Map());
  const selectedRef = useRef(INITIAL_PLANET);
  const warpRef = useRef(1.4);
  const gravityRef = useRef(1);
  const scanRef = useRef(true);
  const physicsModeRef = useRef(true);
  const pausedRef = useRef(false);
  const [selectedPlanet, setSelectedPlanet] = useState<Planet>(INITIAL_PLANET);
  const [warpSpeed, setWarpSpeed] = useState(1.4);
  const [gravityScale, setGravityScale] = useState(1);
  const [physicsMode, setPhysicsMode] = useState(true);
  const [scanMode, setScanMode] = useState(true);
  const [paused, setPaused] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const missionStats = useMemo(
    () => [
      { label: 'Signal', value: `${selectedPlanet.signal}%` },
      { label: 'Thermal', value: `${selectedPlanet.thermal}%` },
      { label: 'Mass Index', value: selectedPlanet.massIndex.toString() },
      { label: 'Ecc.', value: selectedPlanet.eccentricity.toFixed(2) },
    ],
    [selectedPlanet]
  );

  const physicsStats = useMemo(() => {
    const velocity = computeOrbitalVelocity(selectedPlanet, gravityScale);
    const orbitalEnergy =
      selectedPlanet.orbit > 0 ? -GRAVITATIONAL_PARAMETER / (2 * selectedPlanet.orbit) : 0;

    return [
      { label: 'Velocity', value: selectedPlanet.orbit > 0 ? `${velocity.toFixed(2)} u/s` : 'anchor' },
      { label: 'Inclination', value: `${selectedPlanet.inclination.toFixed(1)} deg` },
      { label: 'Gravity', value: `${gravityScale.toFixed(2)}x` },
      { label: 'Energy', value: selectedPlanet.orbit > 0 ? orbitalEnergy.toFixed(2) : 'core' },
    ];
  }, [gravityScale, selectedPlanet]);

  useEffect(() => {
    selectedRef.current = selectedPlanet;
  }, [selectedPlanet]);

  useEffect(() => {
    warpRef.current = warpSpeed;
  }, [warpSpeed]);

  useEffect(() => {
    gravityRef.current = gravityScale;
    physicsRef.current.forEach((state, name) => {
      const planet = PLANETS.find(item => item.name === name);
      if (planet) state.angularVelocity = computeOrbitalVelocity(planet, gravityScale) / Math.max(planet.orbit, 1);
    });
  }, [gravityScale]);

  useEffect(() => {
    physicsModeRef.current = physicsMode;
  }, [physicsMode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    scanRef.current = scanMode;
  }, [scanMode]);

  useEffect(() => {
    if (!containerRef.current || webglUnavailable) return;

    const host = containerRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020711);
    scene.fog = new THREE.FogExp2(0x020711, 0.018);

    const camera = new THREE.PerspectiveCamera(58, host.clientWidth / host.clientHeight, 0.1, 1000);
    camera.position.set(0, 19, 34);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (error) {
      console.warn('[Hologram] WebGL unavailable, using fallback renderer.', error);
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const group = new THREE.Group();
    group.rotation.x = -0.22;
    sceneGroupRef.current = group;
    scene.add(group);

    scene.add(new THREE.AmbientLight(0x8bdcff, 0.38));
    const keyLight = new THREE.PointLight(0xffffff, 3.4, 160);
    keyLight.position.set(0, 0, 0);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x22d3ee, 2.4, 120);
    rimLight.position.set(18, 20, 24);
    scene.add(rimLight);

    const baseGrid = new THREE.GridHelper(72, 36, 0x0891b2, 0x0f172a);
    baseGrid.position.y = -2.8;
    (baseGrid.material as THREE.Material).transparent = true;
    (baseGrid.material as THREE.Material).opacity = 0.22;
    group.add(baseGrid);

    const projectionRing = new THREE.Mesh(
      new THREE.RingGeometry(7.8, 8.05, 160),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
    );
    projectionRing.rotation.x = -Math.PI / 2;
    projectionRing.position.y = -2.2;
    group.add(projectionRing);

    const starGeometry = new THREE.BufferGeometry();
    const starCount = 1800;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 72;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(
      new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({ color: 0xdffbff, size: 0.08, transparent: true, opacity: 0.78 })
      )
    );

    PLANETS.forEach(planet => {
      const mesh = createPlanetMesh(planet);
      mesh.position.x = planet.orbit;
      meshesRef.current.set(planet.name, mesh);
      group.add(mesh);

      physicsRef.current.set(planet.name, {
        angle: planet.orbit * 0.47,
        angularVelocity: computeOrbitalVelocity(planet, gravityRef.current) / Math.max(planet.orbit, 1),
        eccentricity: planet.eccentricity,
        inclination: planet.inclination,
        semiMajorAxis: planet.orbit,
      });

      if (planet.orbit > 0) group.add(createOrbit(planet));

      const label = makeLabel(planet.name, planet.glow);
      if (label) {
        label.position.set(planet.orbit, planet.size + 1.35, 0);
        label.visible = planet.name === selectedRef.current.name;
        labelsRef.current.set(planet.name, label);
        group.add(label);
      }
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const setTargetFromEvent = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(Array.from(meshesRef.current.values()));
      const hit = hits[0]?.object as THREE.Mesh | undefined;
      if (hit?.userData?.name) setSelectedPlanet(hit.userData as Planet);
    };
    host.addEventListener('pointerdown', setTargetFromEvent);

    const clock = new THREE.Clock();
    let animationId = 0;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.04);
      const selected = selectedRef.current;
      const warp = pausedRef.current ? 0 : warpRef.current;
      const gravity = gravityRef.current;
      const physicsEnabled = physicsModeRef.current;

      group.rotation.y += delta * 0.055 * warp;
      projectionRing.rotation.z += delta * 0.32 * (scanRef.current ? 1 : 0.15);

      PLANETS.forEach(planet => {
        const mesh = meshesRef.current.get(planet.name);
        if (!mesh) return;

        if (planet.orbit > 0) {
          const state = physicsRef.current.get(planet.name);
          if (state && physicsEnabled) {
            state.angularVelocity = computeOrbitalVelocity(planet, gravity) / Math.max(planet.orbit, 1);
            state.angle += state.angularVelocity * delta * warp;
            mesh.position.copy(getPhysicsPosition(state));
          } else {
            const angle = performance.now() * 0.00006 * planet.speed * warp + planet.orbit;
            mesh.position.x = Math.cos(angle) * planet.orbit;
            mesh.position.y = 0;
            mesh.position.z = Math.sin(angle) * planet.orbit;
          }
        }

        mesh.rotation.y += delta * (planet.type === 'star' ? 0.3 : 0.72) * Math.max(warp, 0.2);
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity =
          planet.name === selected.name ? 0.9 : planet.type === 'star' ? 1.4 : scanRef.current ? 0.32 : 0.16;

        const label = labelsRef.current.get(planet.name);
        if (label) {
          label.visible = planet.name === selected.name;
          label.position.x = mesh.position.x;
          label.position.z = mesh.position.z;
        }
      });

      const targetMesh = meshesRef.current.get(selected.name);
      if (targetMesh && cameraRef.current) {
        const desired = new THREE.Vector3(
          targetMesh.position.x * 0.32,
          selected.orbit === 0 ? 12 : 15,
          29 - Math.min(selected.orbit * 0.22, 8)
        );
        cameraRef.current.position.lerp(desired, 0.035);
        cameraRef.current.lookAt(targetMesh.position.x * 0.18, 0, targetMesh.position.z * 0.18);
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      host.removeEventListener('pointerdown', setTargetFromEvent);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
      renderer.dispose();
      meshesRef.current.clear();
      labelsRef.current.clear();
      physicsRef.current.clear();
    };
  }, [webglUnavailable]);

  const selectPlanet = (planet: Planet) => {
    setSelectedPlanet(planet);
  };

  const resetView = () => {
    setWarpSpeed(1.4);
    setGravityScale(1);
    setPhysicsMode(true);
    setScanMode(true);
    setPaused(false);
    setSelectedPlanet(INITIAL_PLANET);
  };

  const renderControlPanel = () => (
    <aside className="hologram-panel hologram-controls">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[0.66rem] uppercase tracking-[0.28em] text-cyan-200/70">Projection Array</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Hologram Controls</h2>
        </div>
        <button
          type="button"
          onClick={() => setPaused(value => !value)}
          className="hologram-icon-button"
          aria-label={paused ? 'Resume orbit animation' : 'Pause orbit animation'}
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setScanMode(value => !value)}
          className={`hologram-command ${scanMode ? 'is-active' : ''}`}
        >
          <ScanLine className="h-4 w-4" />
          Scan
        </button>
        <button
          type="button"
          onClick={() => setPhysicsMode(value => !value)}
          className={`hologram-command ${physicsMode ? 'is-active' : ''}`}
        >
          <Waves className="h-4 w-4" />
          Physics
        </button>
        <button type="button" onClick={resetView} className="hologram-command">
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-300">Warp Speed</span>
          <span className="font-mono text-cyan-200">{warpSpeed.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0.2"
          max="4"
          step="0.1"
          value={warpSpeed}
          onChange={event => setWarpSpeed(parseFloat(event.target.value))}
          className="hologram-slider"
        />
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-300">Gravity Field</span>
          <span className="font-mono text-amber-100">{gravityScale.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min="0.35"
          max="2.5"
          step="0.05"
          value={gravityScale}
          onChange={event => setGravityScale(parseFloat(event.target.value))}
          className="hologram-slider gravity"
        />
      </div>

      <div className="mt-5 space-y-2">
        {PLANETS.map(planet => (
          <button
            key={planet.name}
            type="button"
            onClick={() => selectPlanet(planet)}
            className={`hologram-target ${selectedPlanet.name === planet.name ? 'is-active' : ''}`}
          >
            <span className="h-3 w-3 rounded-full shadow-[0_0_12px_currentColor]" style={{ color: planet.glow, background: planet.color }} />
            <span>{planet.name}</span>
            <span className="ml-auto text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">{planet.status}</span>
          </button>
        ))}
      </div>
    </aside>
  );

  const renderIntelPanel = () => (
    <section className="hologram-panel hologram-intel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.66rem] uppercase tracking-[0.3em] text-amber-100/70">Target Intelligence</p>
          <h1 className="mt-1 text-4xl font-semibold leading-none text-white">{selectedPlanet.name}</h1>
          <p className="mt-2 text-sm uppercase tracking-[0.2em] text-cyan-200">{selectedPlanet.mission}</p>
        </div>
        <div className="grid h-14 w-14 place-items-center border border-cyan-300/40 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
          <Crosshair className="h-6 w-6" />
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-300">{selectedPlanet.details}</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {missionStats.map(stat => (
          <div key={stat.label} className="border border-white/10 bg-white/[0.045] p-3">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
            <p className="mt-1 font-mono text-lg text-cyan-100">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {physicsStats.map(stat => (
          <div key={stat.label} className="border border-amber-200/10 bg-amber-200/[0.045] p-3">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
            <p className="mt-1 font-mono text-base text-amber-100">{stat.value}</p>
          </div>
        ))}
      </div>
    </section>
  );

  const renderFallbackProjection = () => (
    <section className="hologram-fallback-stage">
      <div className="fallback-sun" />
      {PLANETS.filter(planet => planet.orbit > 0).map((planet, index) => {
        const { orbitSize, bodySize } = fallbackPlanetStyle(planet, index);
        return (
          <div
            key={planet.name}
            className="fallback-orbit"
            style={{
              width: orbitSize,
              height: orbitSize,
              marginLeft: -orbitSize / 2,
              marginTop: -orbitSize / 2,
              animationDuration: `${(24 + index * 8) / (physicsMode ? Math.sqrt(gravityScale) : 1)}s`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          >
            <button
              type="button"
              className={`fallback-planet ${selectedPlanet.name === planet.name ? 'is-active' : ''}`}
              onClick={() => selectPlanet(planet)}
              style={{
                width: bodySize,
                height: bodySize,
                marginLeft: -bodySize / 2,
                top: -bodySize / 2,
                background: planet.color,
                color: planet.glow,
              }}
              aria-label={`Inspect ${planet.name}`}
            />
          </div>
        );
      })}
      <div className="fallback-scan" />
      <div className="absolute left-6 top-6 max-w-md">
        <div className="mb-3 inline-flex items-center gap-2 border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-amber-100">
          <AlertTriangle className="h-4 w-4" />
          WebGL fallback active
        </div>
        <h2 className="text-3xl font-semibold text-white">GPU-Free Orbital Projection</h2>
        <p className="mt-2 text-sm text-slate-300">
          Hardware acceleration is unavailable, so ASTRA rendered the hologram as a CSS command map with gravity-scaled orbital timing.
        </p>
      </div>
    </section>
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020711] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(34,211,238,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.055)_1px,transparent_1px)] bg-[size:42px_42px]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(34,211,238,0.16),transparent_32%),radial-gradient(circle_at_82%_78%,rgba(251,191,36,0.09),transparent_30%)]" />

      <main className="relative z-10 grid min-h-screen grid-cols-1 gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="relative min-h-[620px] overflow-hidden border border-cyan-400/20 bg-slate-950/30 shadow-[0_0_70px_rgba(8,145,178,0.16)]">
          <div className="pointer-events-none absolute inset-x-10 top-8 z-20 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.34em] text-cyan-200/75">Astra Holographic Cartography</p>
              <h1 className="mt-2 max-w-3xl text-4xl font-semibold leading-tight text-white md:text-6xl">
                Solar Command Projection
              </h1>
            </div>
            <div className="hidden items-center gap-2 border border-emerald-300/25 bg-emerald-300/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-emerald-100 md:flex">
              <Radio className="h-4 w-4" />
              {webglUnavailable ? 'Fallback renderer' : 'Live render lock'}
            </div>
          </div>

          {webglUnavailable ? (
            renderFallbackProjection()
          ) : (
            <>
              <div ref={containerRef} className="absolute inset-0" />
              <div className={`hologram-scanline ${scanMode ? 'is-active' : ''}`} />
              <div className="hologram-vignette" />
            </>
          )}

          <div className="pointer-events-none absolute bottom-5 left-5 right-5 z-20">
            {renderIntelPanel()}
          </div>
        </section>

        <div className="space-y-5">
          {renderControlPanel()}

          <section className="hologram-panel">
            <div className="mb-4 flex items-center gap-2 text-cyan-100">
              <Satellite className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Mission Features</h2>
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-amber-200" />
                Procedural planet materials and atmosphere shells
              </div>
              <div className="flex items-center gap-3">
                <ScanLine className="h-4 w-4 text-cyan-200" />
                Animated scan sweep with selectable target locks
              </div>
              <div className="flex items-center gap-3">
                <Gauge className="h-4 w-4 text-emerald-200" />
                Per-body signal, thermal, class, and mass readouts
              </div>
              <div className="flex items-center gap-3">
                <Waves className="h-4 w-4 text-amber-200" />
                Gravity-scaled elliptical orbits with inclination and energy readouts
              </div>
            </div>
          </section>
        </div>
      </main>

      <style>{`
        .hologram-panel {
          border: 1px solid rgba(34, 211, 238, 0.22);
          background:
            linear-gradient(135deg, rgba(15, 23, 42, 0.86), rgba(2, 6, 23, 0.76)),
            linear-gradient(90deg, rgba(34, 211, 238, 0.08), rgba(251, 191, 36, 0.04));
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 22px 58px rgba(0,0,0,0.35);
          backdrop-filter: blur(18px);
          padding: 1.25rem;
        }

        .hologram-controls {
          max-height: calc(100vh - 2rem);
          overflow: auto;
        }

        .hologram-intel {
          max-width: 780px;
        }

        .hologram-icon-button,
        .hologram-command {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          border: 1px solid rgba(103, 232, 249, 0.32);
          background: rgba(8, 47, 73, 0.36);
          color: rgb(207, 250, 254);
          transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
        }

        .hologram-icon-button {
          height: 2.5rem;
          width: 2.5rem;
        }

        .hologram-command {
          min-height: 2.6rem;
          padding: 0.65rem 0.8rem;
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .hologram-command:hover,
        .hologram-icon-button:hover,
        .hologram-command.is-active {
          border-color: rgba(34, 211, 238, 0.72);
          background: rgba(34, 211, 238, 0.16);
          transform: translateY(-1px);
        }

        .hologram-slider {
          width: 100%;
          accent-color: rgb(34, 211, 238);
        }

        .hologram-slider.gravity {
          accent-color: rgb(251, 191, 36);
        }

        .hologram-target {
          display: flex;
          width: 100%;
          align-items: center;
          gap: 0.75rem;
          border: 1px solid rgba(148, 163, 184, 0.14);
          background: rgba(15, 23, 42, 0.56);
          padding: 0.72rem 0.8rem;
          text-align: left;
          color: rgb(226, 232, 240);
          transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease;
        }

        .hologram-target:hover,
        .hologram-target.is-active {
          border-color: rgba(34, 211, 238, 0.62);
          background: rgba(34, 211, 238, 0.12);
          transform: translateX(2px);
        }

        .hologram-scanline {
          pointer-events: none;
          position: absolute;
          inset: 0;
          opacity: 0;
          background: linear-gradient(180deg, transparent 0%, rgba(34, 211, 238, 0.18) 49%, transparent 52%);
        }

        .hologram-scanline.is-active {
          opacity: 1;
          animation: hologramScan 3.6s linear infinite;
        }

        .hologram-vignette {
          pointer-events: none;
          position: absolute;
          inset: 0;
          box-shadow: inset 0 0 120px rgba(0,0,0,0.86), inset 0 0 36px rgba(34,211,238,0.18);
        }

        .hologram-fallback-stage {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.14), transparent 42%);
        }

        .fallback-sun {
          position: absolute;
          left: 50%;
          top: 50%;
          height: 6.5rem;
          width: 6.5rem;
          transform: translate(-50%, -50%);
          border-radius: 999px;
          background: rgb(251, 191, 36);
          box-shadow: 0 0 75px rgba(251, 191, 36, 0.78);
        }

        .fallback-orbit {
          position: absolute;
          left: 50%;
          top: 50%;
          border-radius: 999px;
          border: 1px solid rgba(103, 232, 249, 0.2);
          animation: orbitSpin linear infinite;
        }

        .fallback-planet {
          position: absolute;
          left: 50%;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.42);
          box-shadow: 0 0 22px currentColor;
        }

        .fallback-planet.is-active {
          outline: 2px solid rgba(34, 211, 238, 0.9);
          outline-offset: 4px;
        }

        .fallback-scan {
          position: absolute;
          inset: 11%;
          border-radius: 999px;
          border: 1px solid rgba(34, 211, 238, 0.2);
          animation: pulseRing 2.8s ease-in-out infinite;
        }

        @keyframes hologramScan {
          from { transform: translateY(-100%); }
          to { transform: translateY(100%); }
        }

        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulseRing {
          0%, 100% { transform: scale(0.96); opacity: 0.45; }
          50% { transform: scale(1.04); opacity: 0.95; }
        }

        @media (max-width: 1023px) {
          .hologram-intel {
            max-width: none;
          }

          .hologram-controls {
            max-height: none;
          }
        }
      `}</style>
    </div>
  );
}
