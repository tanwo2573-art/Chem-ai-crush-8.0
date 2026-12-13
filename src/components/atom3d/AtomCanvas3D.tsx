import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import type { AtomAnalysis } from '../../chemistry/atomPhysics';
import {
  createContactShadowTexture,
  createOrbitalLobeGeometry,
  createPolarStageTexture,
  generateNucleonLayout,
} from './atomSceneBuilders';

export type AtomViewMode = 'bohr' | 'quantum';
export type CameraPreset = 'overview' | 'nucleus' | 'top';

export interface InspectedTarget {
  zone: 'nucleus' | 'shell';
  labelKk: string;
  detailKk: string;
}

interface AtomCanvas3DProps {
  analysis: AtomAnalysis;
  onInspect?: (target: InspectedTarget | null) => void;
}

const SHELL_INCLINATIONS: Array<[number, number, number]> = [
  [0.28, 0.15, 0.08],
  [-0.42, 0.55, 0.18],
  [0.58, -0.38, -0.22],
  [-0.22, -0.48, 0.42],
];

const SHELL_BASE_RADII = [1.85, 2.95, 4.05, 5.15];
const SHELL_SPEEDS = [1.35, -0.92, 0.68, -0.48];
const SHELL_NAMES_KK = ['K-қабат (n=1)', 'L-қабат (n=2)', 'M-қабат (n=3)', 'N-қабат (n=4)'];

// Module-scope reusable scratch math objects (zero-GC render loop)
const _dummy = new THREE.Object3D();
const _vec3A = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function AtomCanvas3D({ analysis, onInspect }: AtomCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<AtomViewMode>('bohr');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [exploded, setExploded] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs synced into Three.js loop without remounting WebGLRenderer
  const analysisRef = useRef<AtomAnalysis>(analysis);
  const viewModeRef = useRef<AtomViewMode>(viewMode);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const explodedTargetRef = useRef<number>(exploded);
  const onInspectRef = useRef(onInspect);
  const cameraCommandRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 4.2, 13.6),
    target: new THREE.Vector3(0, -0.5, 0),
  });
  const rebuildSceneAtomsRef = useRef<(() => void) | null>(null);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    analysisRef.current = analysis;
    rebuildSceneAtomsRef.current?.();
    wakeLoopRef.current?.();
  }, [analysis]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    rebuildSceneAtomsRef.current?.();
    wakeLoopRef.current?.();
  }, [viewMode]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeLoopRef.current?.();
  }, [isPlaying]);

  useEffect(() => {
    explodedTargetRef.current = exploded;
    wakeLoopRef.current?.();
  }, [exploded]);

  useEffect(() => {
    onInspectRef.current = onInspect;
  }, [onInspect]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      cameraCommandRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 4.2, 13.6),
        target: new THREE.Vector3(0, -0.5, 0),
      };
    } else if (preset === 'nucleus') {
      cameraCommandRef.current = {
        active: true,
        pos: new THREE.Vector3(1.8, 1.4, 3.8),
        target: new THREE.Vector3(0, 0, 0),
      };
    } else {
      cameraCommandRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 14.5, 0.9),
        target: new THREE.Vector3(0, 0, 0),
      };
    }
    wakeLoopRef.current?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglError('3D WebGL жүйесі осы құрылғыда іске қосылмады.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f1fc);
    scene.fog = new THREE.FogExp2(0xf4f1fc, 0.02);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.2, 13.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.target.set(0, -0.5, 0);

    controls.addEventListener('start', () => {
      cameraCommandRef.current.active = false;
    });

    // Studio 3-point lighting rig (warm key + cool lavender/cyan fill + rim)
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0xd8ccf4, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.45);
    keyLight.position.set(6, 10, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 0.75);
    rimLight.position.set(-7, 4, -8);
    scene.add(rimLight);

    // Calibrated Scientific Stage & Pedestal (multi-part grounded Group)
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, -5.1, 0);
    scene.add(stageGroup);

    const polarTex = createPolarStageTexture();
    polarTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const dialGeo = new THREE.CircleGeometry(4.5, 64);
    const dialMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: polarTex,
      roughness: 0.55,
      metalness: 0.08,
    });
    const dialMesh = new THREE.Mesh(dialGeo, dialMat);
    dialMesh.rotation.x = -Math.PI / 2;
    dialMesh.position.y = 0.03;
    dialMesh.receiveShadow = !isSoftwareGl;
    stageGroup.add(dialMesh);

    const bezelProfile = [
      new THREE.Vector2(4.46, 0),
      new THREE.Vector2(4.7, 0),
      new THREE.Vector2(4.7, 0.07),
      new THREE.Vector2(4.52, 0.1),
      new THREE.Vector2(4.46, 0.04),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelProfile, 64);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      roughness: 0.35,
      metalness: 0.55,
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    stageGroup.add(bezelMesh);

    const shadowTex = createContactShadowTexture();
    const shadowDiscGeo = new THREE.CircleGeometry(3.0, 32);
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.06;
    stageGroup.add(shadowDisc);

    // Atom Root Group (centered at origin)
    const atomRoot = new THREE.Group();
    scene.add(atomRoot);

    // Shared geometries & materials for protons, neutrons, electrons
    const nucleonGeo = new THREE.SphereGeometry(0.21, 20, 16);
    const electronGeo = new THREE.SphereGeometry(0.145, 16, 14);
    const electronCollarGeo = new THREE.TorusGeometry(0.21, 0.022, 8, 20);

    const protonMat = new THREE.MeshPhysicalMaterial({
      color: 0x5b21b6,
      roughness: 0.2,
      metalness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    });
    const neutronMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.52,
      metalness: 0.35,
    });
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.25,
    });
    const ringMatDefault = new THREE.MeshStandardMaterial({
      color: 0x6d28d9,
      roughness: 0.3,
      metalness: 0.45,
      transparent: true,
      opacity: 0.82,
    });
    const ringMatHighlight = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.55,
      transparent: true,
      opacity: 0.95,
    });

    const coreHaloGeo = new THREE.SphereGeometry(0.32, 24, 18);
    const coreHaloMat = new THREE.MeshPhysicalMaterial({
      color: 0x7c3aed,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const coreHaloMesh = new THREE.Mesh(coreHaloGeo, coreHaloMat);
    atomRoot.add(coreHaloMesh);

    // InstancedMeshes with max capacity (36 protons, 54 neutrons, 36 electrons)
    const protonInstanced = new THREE.InstancedMesh(nucleonGeo, protonMat, 36);
    protonInstanced.frustumCulled = false;
    protonInstanced.castShadow = !isSoftwareGl;
    atomRoot.add(protonInstanced);

    const neutronInstanced = new THREE.InstancedMesh(nucleonGeo, neutronMat, 54);
    neutronInstanced.frustumCulled = false;
    neutronInstanced.castShadow = !isSoftwareGl;
    atomRoot.add(neutronInstanced);

    const electronInstanced = new THREE.InstancedMesh(electronGeo, electronMat, 36);
    electronInstanced.frustumCulled = false;
    atomRoot.add(electronInstanced);

    const collarInstanced = new THREE.InstancedMesh(electronCollarGeo, ringMatHighlight, 36);
    collarInstanced.frustumCulled = false;
    atomRoot.add(collarInstanced);

    // Invisible Nucleus Raycast Proxy
    const nucleusProxyGeo = new THREE.SphereGeometry(0.9, 14, 12);
    const nucleusProxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const nucleusProxy = new THREE.Mesh(nucleusProxyGeo, nucleusProxyMat);
    nucleusProxy.layers.set(1);
    nucleusProxy.userData = { zone: 'nucleus' as const };
    atomRoot.add(nucleusProxy);

    // 4 Orbital Shell Groups
    const shellGroups: THREE.Group[] = [];
    const shellRings: THREE.Mesh[] = [];
    const shellGeometries: THREE.TorusGeometry[] = [];
    const interactables: THREE.Object3D[] = [nucleusProxy];

    for (let s = 0; s < 4; s++) {
      const grp = new THREE.Group();
      grp.rotation.set(SHELL_INCLINATIONS[s][0], SHELL_INCLINATIONS[s][1], SHELL_INCLINATIONS[s][2]);
      const torusGeo = new THREE.TorusGeometry(SHELL_BASE_RADII[s], 0.04, 12, 80);
      shellGeometries.push(torusGeo);
      const ringMesh = new THREE.Mesh(torusGeo, ringMatDefault);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.layers.enable(1);
      ringMesh.userData = { zone: 'shell' as const, shellIndex: s };
      grp.add(ringMesh);
      atomRoot.add(grp);
      shellGroups.push(grp);
      shellRings.push(ringMesh);
      interactables.push(ringMesh);
    }

    // Quantum Probability Cloud Group
    const quantumGroup = new THREE.Group();
    atomRoot.add(quantumGroup);
    const lobeGeo = createOrbitalLobeGeometry(2.35, 0.88);
    const quantumSMat = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const quantumPMat = new THREE.MeshPhysicalMaterial({
      color: 0x7c3aed,
      roughness: 0.25,
      metalness: 0.08,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const quantumSGeo = new THREE.SphereGeometry(1, 28, 22);

    const quantumSMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const sm = new THREE.Mesh(quantumSGeo, quantumSMat);
      quantumGroup.add(sm);
      quantumSMeshes.push(sm);
    }

    const pAxes: Array<[number, number, number]> = [
      [0, 0, Math.PI / 2],
      [0, 0, -Math.PI / 2],
      [0, 0, 0],
      [Math.PI, 0, 0],
      [Math.PI / 2, 0, 0],
      [-Math.PI / 2, 0, 0],
    ];
    const pLobeMeshes: THREE.Mesh[] = pAxes.map((rot) => {
      const m = new THREE.Mesh(lobeGeo, quantumPMat);
      m.rotation.set(rot[0], rot[1], rot[2]);
      quantumGroup.add(m);
      return m;
    });

    // State caches for rendering
    let nucleonLayout = generateNucleonLayout(analysisRef.current.protons, analysisRef.current.neutrons);
    let currentExploded = explodedTargetRef.current;
    let inspectedZone: { zone: 'nucleus' | 'shell'; shellIndex?: number } | null = null;
    let simTime = 0;

    const rebuildAtomStructure = () => {
      const curr = analysisRef.current;
      nucleonLayout = generateNucleonLayout(curr.protons, curr.neutrons);

      let pIdx = 0;
      let nIdx = 0;
      for (let i = 0; i < nucleonLayout.length; i++) {
        const nuc = nucleonLayout[i];
        _dummy.position.set(nuc.x, nuc.y, nuc.z);
        _dummy.scale.setScalar(1);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        if (nuc.isProton && pIdx < 36) {
          protonInstanced.setMatrixAt(pIdx++, _dummy.matrix);
        } else if (!nuc.isProton && nIdx < 54) {
          neutronInstanced.setMatrixAt(nIdx++, _dummy.matrix);
        }
      }
      protonInstanced.count = pIdx;
      neutronInstanced.count = nIdx;
      protonInstanced.instanceMatrix.needsUpdate = true;
      neutronInstanced.instanceMatrix.needsUpdate = true;

      const totalNucleons = curr.protons + curr.neutrons;
      const coreScale = Math.max(0.55, 0.45 + 0.25 * Math.cbrt(totalNucleons));
      coreHaloMesh.scale.setScalar(coreScale);
      nucleusProxy.scale.setScalar(Math.max(0.75, coreScale * 1.15));

      const isQuantum = viewModeRef.current === 'quantum';
      quantumGroup.visible = isQuantum;

      for (let s = 0; s < 4; s++) {
        const hasElectrons = curr.shells[s] > 0;
        shellGroups[s].visible = hasElectrons;
        shellRings[s].visible = hasElectrons && !isQuantum;
        shellRings[s].material =
          inspectedZone?.zone === 'shell' && inspectedZone.shellIndex === s
            ? ringMatHighlight
            : ringMatDefault;
      }

      if (isQuantum) {
        const hasP = curr.subshells.some((sub) => sub.l === 'p' || sub.l === 'd');
        for (let i = 0; i < 4; i++) {
          const active = curr.shells[i] > 0;
          quantumSMeshes[i].visible = active;
          if (active) {
            quantumSMeshes[i].scale.setScalar(SHELL_BASE_RADII[i] * 0.85);
          }
        }
        const pScale = curr.shells[3] > 0 ? 1.85 : curr.shells[2] > 0 ? 1.45 : 1.05;
        pLobeMeshes.forEach((m) => {
          m.visible = hasP;
          m.scale.setScalar(pScale);
        });
      }

      electronInstanced.count = curr.electrons;
      collarInstanced.count = isQuantum ? 0 : curr.electrons;
    };

    rebuildSceneAtomsRef.current = rebuildAtomStructure;
    rebuildAtomStructure();

    // Throttled Raycaster for Nucleus & Shell inspection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastRaycastTime = 0;

    const performRaycast = (clientX: number, clientY: number, emitSelection: boolean) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);

      if (hits.length > 0) {
        const data = hits[0].object.userData as { zone: 'nucleus' | 'shell'; shellIndex?: number };
        renderer.domElement.style.cursor = 'pointer';
        if (emitSelection) {
          inspectedZone = data;
          rebuildAtomStructure();
          const curr = analysisRef.current;
          if (data.zone === 'nucleus') {
            onInspectRef.current?.({
              zone: 'nucleus',
              labelKk: `${curr.element.nameKk} ядросы`,
              detailKk: `${curr.protons} протон (p⁺) · ${curr.neutrons} нейтрон (n⁰) · Массалық сан A = ${curr.massNumber}`,
            });
          } else if (typeof data.shellIndex === 'number') {
            const idx = data.shellIndex;
            onInspectRef.current?.({
              zone: 'shell',
              labelKk: SHELL_NAMES_KK[idx],
              detailKk: `Электрондар саны: ${curr.shells[idx]} e⁻ · Радиус деңгейі n = ${idx + 1}`,
            });
          }
          wakeLoopRef.current?.();
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (emitSelection && inspectedZone) {
          inspectedZone = null;
          rebuildAtomStructure();
          onInspectRef.current?.(null);
          wakeLoopRef.current?.();
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastTime < 75) return;
      lastRaycastTime = now;
      performRaycast(e.clientX, e.clientY, false);
    };

    const handleClick = (e: MouseEvent) => {
      performRaycast(e.clientX, e.clientY, true);
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D графикалық контекст уақытша үзілді. Қалпына келтірілуде...');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      wakeLoopRef.current?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      wakeLoopRef.current?.();
    };
    const sizeObserver = new ResizeObserver(handleResize);
    sizeObserver.observe(container);
    handleResize();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Software-WebGL-safe frame pacing & on-demand rendering
    let frameId = 0;
    let disposed = false;
    let loopRunning = false;
    let lastTickTime = performance.now();

    function updateSceneKinematics(dt: number) {
      const curr = analysisRef.current;

      // Smooth exponential damping for exploded shell separation
      currentExploded = THREE.MathUtils.damp(currentExploded, explodedTargetRef.current, 8, dt);

      // Smooth damped camera preset transitions
      if (cameraCommandRef.current.active) {
        const alpha = 1 - Math.exp(-7 * dt);
        camera.position.lerp(cameraCommandRef.current.pos, alpha);
        controls.target.lerp(cameraCommandRef.current.target, alpha);
        if (
          camera.position.distanceTo(cameraCommandRef.current.pos) < 0.03 &&
          controls.target.distanceTo(cameraCommandRef.current.target) < 0.03
        ) {
          camera.position.copy(cameraCommandRef.current.pos);
          controls.target.copy(cameraCommandRef.current.target);
          cameraCommandRef.current.active = false;
        }
      }

      if (isPlayingRef.current) {
        simTime += dt;
        atomRoot.rotation.y = Math.sin(simTime * 0.15) * 0.08;
      }

      // Update shell scale/offset & place orbiting electrons in world space
      let electronCursor = 0;
      for (let s = 0; s < 4; s++) {
        const count = curr.shells[s];
        const baseR = SHELL_BASE_RADII[s];
        const expandedR = baseR + currentExploded * (s * 0.55);
        const shellScale = expandedR / baseR;
        const yShift = currentExploded * (s - 1.5) * 0.45;

        const grp = shellGroups[s];
        grp.scale.setScalar(shellScale);
        grp.position.y = yShift;

        if (count === 0) continue;

        grp.updateMatrixWorld();
        const speed = SHELL_SPEEDS[s];
        for (let i = 0; i < count; i++) {
          if (electronCursor >= 36) break;
          const angle = (i / count) * Math.PI * 2 + simTime * speed;
          _vec3A.set(Math.cos(angle) * baseR, 0, Math.sin(angle) * baseR);
          _vec3A.applyMatrix4(grp.matrixWorld);

          _dummy.position.copy(_vec3A);
          _dummy.scale.setScalar(1);
          _dummy.rotation.set(simTime * 2.2, angle, 0);
          _dummy.updateMatrix();
          electronInstanced.setMatrixAt(electronCursor, _dummy.matrix);

          if (viewModeRef.current === 'bohr') {
            _dummy.scale.setScalar(1.05);
            _dummy.updateMatrix();
            collarInstanced.setMatrixAt(electronCursor, _dummy.matrix);
          }

          electronCursor++;
        }
      }

      electronInstanced.count = electronCursor;
      electronInstanced.instanceMatrix.needsUpdate = true;
      collarInstanced.count = viewModeRef.current === 'bohr' ? electronCursor : 0;
      collarInstanced.instanceMatrix.needsUpdate = true;

      // Subtle quantum cloud breath
      if (viewModeRef.current === 'quantum') {
        const pulse = 1 + Math.sin(simTime * 1.8) * 0.025;
        quantumGroup.scale.setScalar(pulse);
      }

      controls.update();
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function needsContinuousFrames(): boolean {
      const explodedSettled = Math.abs(currentExploded - explodedTargetRef.current) < 0.004;
      return isPlayingRef.current || cameraCommandRef.current.active || !explodedSettled;
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTickTime) / 1000, 0.05);
      lastTickTime = now;

      updateSceneKinematics(dt);
      renderer.render(scene, camera);

      if (needsContinuousFrames()) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      } else {
        loopRunning = false;
      }
    }

    function wakeLoop() {
      if (disposed) return;
      if (!loopRunning) {
        loopRunning = true;
        lastTickTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    }

    wakeLoopRef.current = wakeLoop;
    controls.addEventListener('change', () => {
      if (!loopRunning && !disposed) {
        renderer.render(scene, camera);
      }
    });

    // Render initial frame immediately so first paint is never blank, then start loop
    updateSceneKinematics(0);
    renderer.render(scene, camera);
    wakeLoop();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      sizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      polarTex.dispose();
      shadowTex.dispose();
      envTexture.dispose();
      dialGeo.dispose();
      dialMat.dispose();
      bezelGeo.dispose();
      bezelMat.dispose();
      shadowDiscGeo.dispose();
      shadowDiscMat.dispose();
      nucleonGeo.dispose();
      electronGeo.dispose();
      electronCollarGeo.dispose();
      protonMat.dispose();
      neutronMat.dispose();
      electronMat.dispose();
      ringMatDefault.dispose();
      ringMatHighlight.dispose();
      coreHaloGeo.dispose();
      coreHaloMat.dispose();
      nucleusProxyGeo.dispose();
      nucleusProxyMat.dispose();
      shellGeometries.forEach((g) => g.dispose());
      lobeGeo.dispose();
      quantumSGeo.dispose();
      quantumSMat.dispose();
      quantumPMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="relative w-full h-full min-h-[460px] bg-[#F4F1FC] rounded-xl overflow-hidden border border-[#DDD6FE]"
      data-testid="atom-3d-canvas"
      data-protons={analysis.protons}
      data-neutrons={analysis.neutrons}
      data-electrons={analysis.electrons}
      data-mode={viewMode}
    >
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full min-h-[460px] cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FAF9FE]/95 p-6 text-center">
          <div className="max-w-sm space-y-2">
            <p className="font-display font-bold text-[#2E1065]">3D көрініс қолжетімсіз</p>
            <p className="text-sm text-[#4C3D70]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Scientific HUD Readout (Solid translucent surface, zero backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 flex flex-col gap-1 bg-white/95 border border-[#DDD6FE] rounded-lg px-3.5 py-2.5 shadow-sm max-w-[260px]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center font-mono text-[#2E1065] leading-none tabular-nums">
            <span className="flex flex-col items-end text-[10px] leading-[1.05] mr-0.5 font-semibold text-[#5B4D7A]">
              <span>{analysis.massNumber}</span>
              <span>{analysis.protons}</span>
            </span>
            <span className="text-lg font-bold">{analysis.element.symbol}</span>
            {analysis.netCharge !== 0 && (
              <span className="text-[11px] font-bold self-start -mt-0.5 ml-0.5 text-[#0891B2]">
                {analysis.netCharge > 0
                  ? analysis.netCharge === 1
                    ? '+'
                    : `${analysis.netCharge}+`
                  : analysis.netCharge === -1
                    ? '−'
                    : `${Math.abs(analysis.netCharge)}−`}
              </span>
            )}
          </span>
          <span className="text-sm font-semibold text-[#4C1D95] truncate">
            {analysis.element.nameKk}
          </span>
        </div>
        <div className="text-xs text-[#5B4D7A] flex items-center gap-1.5 font-mono tabular-nums">
          <span>p⁺:{analysis.protons}</span>
          <span aria-hidden="true">·</span>
          <span>n⁰:{analysis.neutrons}</span>
          <span aria-hidden="true">·</span>
          <span>e⁻:{analysis.electrons}</span>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center w-[min(830px,95%)] pointer-events-none">
        <button
          type="button"
          onClick={() => setHudCollapsed((prev) => !prev)}
          aria-expanded={!hudCollapsed}
          aria-label={hudCollapsed ? 'Басқару панелін ашу' : 'Басқару панелін жасыру'}
          className="pointer-events-auto mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#2E1065] text-white text-xs font-medium hover:bg-[#4C1D95] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {hudCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{hudCollapsed ? 'Басқаруды ашу' : 'Басқаруды жасыру'}</span>
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto w-full bg-white/95 border border-[#DDD6FE] rounded-xl px-3.5 py-2.5 shadow-md flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5">
            {/* Play/Pause & Mode */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Қозғалысты тоқтату' : 'Қозғалысты қосу'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#4C1D95] text-white text-xs font-medium hover:bg-[#3B1578] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Тоқтату' : 'Ойнату'}</span>
              </button>

              <div className="flex items-center bg-[#F4F1FC] p-0.5 rounded-lg border border-[#E6DFF8]">
                <button
                  type="button"
                  onClick={() => setViewMode('bohr')}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'bohr'
                      ? 'bg-white text-[#2E1065] shadow-xs'
                      : 'text-[#5B4D7A] hover:text-[#2E1065]'
                  }`}
                >
                  Орбиталар
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('quantum')}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'quantum'
                      ? 'bg-white text-[#2E1065] shadow-xs'
                      : 'text-[#5B4D7A] hover:text-[#2E1065]'
                  }`}
                >
                  Кванттық бұлт
                </button>
              </div>
            </div>

            {/* Exploded Shell Separation Slider */}
            <label className="flex items-center gap-2 text-xs text-[#3C2D5E] font-medium min-w-[145px] flex-1 max-w-[190px]">
              <Layers className="w-3.5 h-3.5 text-[#0891B2] shrink-0" />
              <span className="whitespace-nowrap">Қабаттар:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={exploded}
                onChange={(e) => setExploded(Number(e.target.value))}
                aria-label="Қабаттарды ажырату деңгейі"
                className="chem-slider w-full"
              />
            </label>

            {/* Camera Presets */}
            <div className="flex items-center gap-1 shrink-0">
              {(
                [
                  ['overview', 'Жалпы'],
                  ['nucleus', 'Ядро'],
                  ['top', 'Жоғарыдан'],
                ] as const
              ).map(([presetId, label]) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => applyCameraPreset(presetId)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cameraPreset === presetId
                      ? 'bg-[#0891B2] text-white border-[#0891B2]'
                      : 'bg-white text-[#4C3D70] border-[#DDD6FE] hover:border-[#4C1D95]'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setExploded(0);
                  applyCameraPreset('overview');
                  onInspect?.(null);
                }}
                aria-label="Камераны бастапқы күйге келтіру"
                title="Бастапқы күй"
                className="p-1.5 rounded-lg border border-[#DDD6FE] text-[#4C3D70] hover:text-[#2E1065] hover:border-[#4C1D95] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
