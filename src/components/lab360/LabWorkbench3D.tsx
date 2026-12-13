/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Camera, RotateCcw } from 'lucide-react';
import type {
  ElectrochemLabState,
  KineticsLabState,
  LabEngineKind,
  MolecularBuilderState,
  PhLabState,
  QualitativeLabState,
  ReactionBenchState,
  SeparationState,
  ThermalLabState,
} from '../../chemistry/labTypes';
import { ELECTROCHEM_PAIRS, MOLECULAR_TARGETS } from '../../chemistry/labEngine';
import {
  buildAlcoholBurnerGroup,
  buildBondBetweenPoints,
  buildGlassBeakerGroup,
  buildRetortStandAndFunnel,
  buildTripodWithGauze,
  createBeakerScaleTexture,
  createBenchSurfaceTexture,
  createScaleLabelTexture,
  detectSoftwareWebGL,
  makeGlassMaterial,
} from './lab3DBuilders';

export interface LabWorkbenchSnapshot {
  engineKind: LabEngineKind;
  separation?: SeparationState;
  qualitative?: QualitativeLabState;
  molecular?: MolecularBuilderState;
  thermal?: ThermalLabState;
  ph?: PhLabState;
  reactionBench?: ReactionBenchState;
  kinetics?: KineticsLabState;
  electrochem?: ElectrochemLabState;
}

interface LabWorkbench3DProps {
  snapshot: LabWorkbenchSnapshot;
  onSelect3DTarget?: (targetId: string) => void;
}

type CamPreset = 'overview' | 'closeup' | 'top';

export function LabWorkbench3D({ snapshot, onSelect3DTarget }: LabWorkbench3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [camPreset, setCamPreset] = useState<CamPreset>('overview');
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const snapshotRef = useRef<LabWorkbenchSnapshot>(snapshot);
  const onSelectRef = useRef(onSelect3DTarget);
  const rebuildRef = useRef<(() => void) | null>(null);
  const renderNowRef = useRef<(() => void) | null>(null);
  const camCmdRef = useRef<{ active: boolean; pos: THREE.Vector3; target: THREE.Vector3 }>({
    active: false,
    pos: new THREE.Vector3(0, 3.3, 6.2),
    target: new THREE.Vector3(0, 1.0, 0),
  });

  useEffect(() => {
    snapshotRef.current = snapshot;
    rebuildRef.current?.();
  }, [snapshot]);

  useEffect(() => {
    onSelectRef.current = onSelect3DTarget;
  }, [onSelect3DTarget]);

  const applyCamera = (preset: CamPreset) => {
    setCamPreset(preset);
    if (preset === 'overview') {
      camCmdRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 3.35, 6.35),
        target: new THREE.Vector3(0, 1.0, 0),
      };
    } else if (preset === 'closeup') {
      camCmdRef.current = {
        active: true,
        pos: new THREE.Vector3(0.6, 2.05, 3.8),
        target: new THREE.Vector3(0, 1.0, 0),
      };
    } else {
      camCmdRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 6.6, 1.4),
        target: new THREE.Vector3(0, 0.8, 0),
      };
    }
    renderNowRef.current?.();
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
      setWebglError('3D WebGL қозғалтқышы іске қосылмады.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3effc);
    scene.fog = new THREE.FogExp2(0xf3effc, 0.025);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 60);
    camera.position.set(0, 3.35, 6.35);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 2.1;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.0, 0);
    controls.addEventListener('start', () => {
      camCmdRef.current.active = false;
    });

    // 3-point laboratory illumination
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0xd8ccf4, 0.95));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.4);
    keyLight.position.set(5, 8, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 0.65);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    // Physical Chemical Lab Workbench & Ceramic Backsplash
    const benchGroup = new THREE.Group();
    const benchTex = createBenchSurfaceTexture();
    benchTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.24, 4.4),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: benchTex,
        roughness: 0.45,
        metalness: 0.06,
      }),
    );
    benchTop.position.set(0, -0.12, 0);
    benchTop.receiveShadow = !isSoftwareGl;
    benchGroup.add(benchTop);

    const frontEdgeTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.64, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.35, metalness: 0.4 }),
    );
    frontEdgeTrim.position.set(0, -0.12, 2.2);
    benchGroup.add(frontEdgeTrim);

    const backsplash = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 3.6, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xebe5fa, roughness: 0.65, metalness: 0.05 }),
    );
    backsplash.position.set(0, 1.8, -2.18);
    benchGroup.add(backsplash);

    // Shelf trim along backsplash
    const shelfTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.08, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.35, metalness: 0.25 }),
    );
    shelfTrim.position.set(0, 2.55, -2.02);
    benchGroup.add(shelfTrim);

    scene.add(benchGroup);

    // Dynamic Lab Apparatus Root
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const interactables: THREE.Object3D[] = [];
    const bubbleMeshes: Array<{ mesh: THREE.Mesh; speed: number; baseY: number; maxY: number }> = [];
    const dynamicSpinners: THREE.Object3D[] = [];
    const flameRefs: THREE.Object3D[] = [];
    const disposableTextures: THREE.Texture[] = [];

    function clearStage() {
      interactables.length = 0;
      bubbleMeshes.length = 0;
      dynamicSpinners.length = 0;
      flameRefs.length = 0;
      while (stageRoot.children.length > 0) {
        const ch = stageRoot.children[0];
        stageRoot.remove(ch);
      }
      while (disposableTextures.length > 0) {
        disposableTextures.pop()?.dispose();
      }
    }

    function addBubbleStream(
      parent: THREE.Object3D,
      x: number,
      baseY: number,
      maxY: number,
      radiusArea: number,
      intensity: number,
      color = 0xf8fafc,
    ) {
      if (intensity <= 0.02) return;
      const count = Math.max(4, Math.round(intensity * 16));
      const geo = new THREE.SphereGeometry(0.032, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        const ang = i * 2.39996;
        const r = Math.sqrt((i + 0.5) / count) * radiusArea;
        m.position.set(x + Math.cos(ang) * r, baseY + (i / count) * (maxY - baseY), Math.sin(ang) * r);
        parent.add(m);
        bubbleMeshes.push({ mesh: m, speed: 0.55 + (i % 4) * 0.22 * intensity, baseY, maxY });
      }
    }

    function rebuildStage() {
      clearStage();
      const snap = snapshotRef.current;

      // ----------------------------------------------------------------------
      // ENGINE 1: MIXTURE SEPARATION («Лас ас тұзын тазарту»)
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'separation' && snap.separation) {
        const s = snap.separation;
        const scaleTex = createBeakerScaleTexture(100);
        disposableTextures.push(scaleTex);

        // Station 1 (Left): Dissolving Beaker + Sand/Salt + Stirring Rod
        const beakerWrap = buildGlassBeakerGroup(0.62, 1.35, isSoftwareGl, scaleTex);
        beakerWrap.group.position.set(-2.2, 0, 0.2);

        const waterFillRatio =
          s.stage === 'initial'
            ? 0.02
            : s.stage === 'water_added' || s.stage === 'stirred' || s.stage === 'filter_assembled'
              ? 0.65
              : 0.1;
        beakerWrap.liquidMesh.visible = waterFillRatio > 0.05;
        beakerWrap.liquidMesh.scale.y = 1.2 * waterFillRatio;
        beakerWrap.liquidMat.color.setHex(
          s.stage === 'stirred' ? 0xcffafe : s.stage === 'water_added' ? 0xdbeafe : 0xbae6fd,
        );

        // Impure salt + sand heap inside beaker before full filtration
        if (s.stage === 'initial' || s.stage === 'water_added' || s.stage === 'stirred') {
          const sandMound = new THREE.Mesh(
            new THREE.ConeGeometry(0.45, s.stage === 'initial' ? 0.34 : 0.18, 16),
            new THREE.MeshStandardMaterial({
              color: s.stage === 'initial' ? 0xd6d3d1 : 0xb45309,
              roughness: 0.9,
            }),
          );
          sandMound.position.y = s.stage === 'initial' ? 0.2 : 0.13;
          beakerWrap.group.add(sandMound);
        }

        // Glass stirring rod
        const rodMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.028, 0.028, 1.85, 10),
          makeGlassMaterial(isSoftwareGl, 0xffffff, 0.65),
        );
        rodMesh.position.set(0.18, 0.96, 0);
        rodMesh.rotation.z = -0.25;
        beakerWrap.group.add(rodMesh);
        if (s.stage === 'stirred') {
          dynamicSpinners.push(rodMesh);
        }

        beakerWrap.group.userData = { targetId: 'add_water', labelKk: '1-стақан: Еріту және араластыру' };
        interactables.push(beakerWrap.group);
        stageRoot.add(beakerWrap.group);

        // Station 2 (Center): Filtration Stand + Funnel + Filter Paper + Receiving Flask
        const filterRig = buildRetortStandAndFunnel(isSoftwareGl);
        filterRig.group.position.set(0, 0, -0.1);
        const funnelVisible =
          s.stage === 'filter_assembled' ||
          s.stage === 'filtered' ||
          s.stage === 'transferred_to_dish' ||
          s.stage === 'heating' ||
          s.stage === 'crystallized';
        filterRig.funnelAssembly.visible = funnelVisible;
        filterRig.filterSandMesh.visible = s.residueSandPct > 0;
        filterRig.flaskLiquidMesh.visible =
          s.stage === 'filtered' || s.stage === 'filter_assembled' ? s.filtrateMl > 0 : false;
        filterRig.group.userData = { targetId: 'pour_to_filter', labelKk: 'Сүзу қондырғысы (SiO₂ бөлу)' };
        interactables.push(filterRig.group);
        stageRoot.add(filterRig.group);

        // Station 3 (Right): Tripod + Burner + Porcelain Evaporating Dish
        const heatGroup = new THREE.Group();
        heatGroup.position.set(2.15, 0, 0.15);
        const tripod = buildTripodWithGauze();
        heatGroup.add(tripod);

        const burner = buildAlcoholBurnerGroup();
        burner.group.position.set(0, 0, 0);
        burner.flameGroup.visible = s.stage === 'heating';
        if (s.stage === 'heating') {
          flameRefs.push(burner.flameGroup);
        }
        heatGroup.add(burner.group);

        // Glazed porcelain evaporating dish
        const dishPts = [
          new THREE.Vector2(0.01, 0),
          new THREE.Vector2(0.36, 0.02),
          new THREE.Vector2(0.68, 0.34),
          new THREE.Vector2(0.64, 0.36),
          new THREE.Vector2(0.34, 0.07),
          new THREE.Vector2(0.01, 0.05),
        ];
        const dish = new THREE.Mesh(
          new THREE.LatheGeometry(dishPts, 24),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.05 }),
        );
        dish.position.y = 1.34;
        heatGroup.add(dish);

        if (s.stage === 'transferred_to_dish') {
          const liq = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.35, 0.14, 20),
            new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.8 }),
          );
          liq.position.y = 1.46;
          heatGroup.add(liq);
        }

        if (s.stage === 'heating' || s.stage === 'crystallized') {
          const saltCrystals = new THREE.Mesh(
            new THREE.ConeGeometry(0.42, 0.2, 18),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
          );
          saltCrystals.position.y = 1.46;
          heatGroup.add(saltCrystals);
        }

        if (s.stage === 'heating') {
          addBubbleStream(heatGroup, 0, 1.58, 2.55, 0.35, 0.8, 0xe0f2fe);
        }

        heatGroup.userData = { targetId: 'heat_evaporate', labelKk: 'Буландыру және кристалдау станциясы' };
        interactables.push(heatGroup);
        stageRoot.add(heatGroup);
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 2: QUALITATIVE ION ANALYSIS (5-TUBE RACK + PIPETTE)
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'qualitative_ions' && snap.qualitative) {
        const q = snap.qualitative;
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.5, metalness: 0.15 });
        const glassMat = makeGlassMaterial(isSoftwareGl);

        // Two-tier test tube rack
        const rackBottom = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 1.15), woodMat);
        rackBottom.position.set(0, 0.06, 0);
        stageRoot.add(rackBottom);

        const rackTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.09, 1.05), woodMat);
        rackTop.position.set(0, 1.35, 0);
        stageRoot.add(rackTop);

        for (const sx of [-2.45, 2.45]) {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 12), woodMat);
          pillar.position.set(sx, 0.72, 0);
          stageRoot.add(pillar);
        }

        const startX = -2.0;
        const gap = 1.0;

        q.tubes.forEach((tube, idx) => {
          const x = startX + idx * gap;
          const isSelected = tube.tubeId === q.selectedTubeId;
          const tubeGrp = new THREE.Group();
          tubeGrp.position.set(x, 0.14, 0);

          // Test tube body + hemi bottom
          const cyl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 1.95, 18, 1, true),
            glassMat,
          );
          cyl.position.y = 1.18;
          cyl.renderOrder = 3;
          tubeGrp.add(cyl);

          const bottomCap = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
            glassMat,
          );
          bottomCap.position.y = 0.21;
          bottomCap.renderOrder = 3;
          tubeGrp.add(bottomCap);

          const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.24, 0.025, 8, 20),
            glassMat,
          );
          rim.rotation.x = Math.PI / 2;
          rim.position.y = 2.15;
          tubeGrp.add(rim);

          // Selection ring base
          if (isSelected) {
            const selRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.32, 0.03, 8, 24),
              new THREE.MeshBasicMaterial({ color: 0x06b6d4 }),
            );
            selRing.rotation.x = Math.PI / 2;
            selRing.position.y = 1.29;
            tubeGrp.add(selRing);
          }

          // Solution liquid
          const liqColor = new THREE.Color(tube.liquidColorHex);
          const liq = new THREE.Mesh(
            new THREE.CylinderGeometry(0.195, 0.195, 1.15, 16),
            new THREE.MeshStandardMaterial({
              color: liqColor,
              transparent: true,
              opacity: 0.54,
              depthWrite: false,
              roughness: 0.15,
            }),
          );
          liq.position.y = 0.75;
          liq.renderOrder = 1;
          tubeGrp.add(liq);

          // Precipitate settled layer
          if (tube.precipitateColorHex) {
            const ppt = new THREE.Mesh(
              new THREE.CylinderGeometry(0.185, 0.16, 0.42, 16),
              new THREE.MeshStandardMaterial({
                color: new THREE.Color(tube.precipitateColorHex),
                roughness: 0.72,
                transparent: true,
                opacity: tube.precipitateOpacity,
              }),
            );
            ppt.position.y = 0.39;
            ppt.renderOrder = 2;
            tubeGrp.add(ppt);
          }

          if (tube.hasGasBubbles) {
            addBubbleStream(tubeGrp, 0, 0.35, 1.32, 0.12, 0.9, 0xffffff);
          }

          tubeGrp.userData = { targetId: tube.tubeId, labelKk: tube.sampleLabelKk };
          interactables.push(tubeGrp);
          stageRoot.add(tubeGrp);

          // Hovering dropper pipette above selected tube
          if (isSelected) {
            const pipette = new THREE.Group();
            pipette.position.set(x, 2.75, 0);
            const tip = new THREE.Mesh(
              new THREE.CylinderGeometry(0.06, 0.018, 0.65, 12),
              glassMat,
            );
            pipette.add(tip);
            const bulb = new THREE.Mesh(
              new THREE.SphereGeometry(0.12, 14, 12),
              new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.4 }),
            );
            bulb.scale.y = 1.4;
            bulb.position.y = 0.45;
            pipette.add(bulb);
            stageRoot.add(pipette);
          }
        });
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 3: 3D MOLECULAR & DIAMOND LATTICE CONSTRUCTOR
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'molecular_builder' && snap.molecular) {
        const m = snap.molecular;
        const spec = MOLECULAR_TARGETS[m.targetId] ?? MOLECULAR_TARGETS.N2;

        // Display pedestal
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(2.0, 2.2, 0.16, 36),
          new THREE.MeshStandardMaterial({ color: 0xd8ccf4, roughness: 0.35, metalness: 0.3 }),
        );
        ped.position.y = 0.08;
        stageRoot.add(ped);

        const molGroup = new THREE.Group();
        molGroup.position.set(m.targetId === 'DIAMOND' ? -0.35 : 0, 1.65, 0);
        dynamicSpinners.push(molGroup);

        const atomColors: Record<string, number> = {
          C: 0x334155,
          N: 0x2563eb,
          O: 0xdc2626,
          H: 0xf8fafc,
          Cl: 0x10b981,
        };
        const atomRadii: Record<string, number> = {
          C: m.targetId === 'DIAMOND' ? 0.34 : 0.44,
          N: 0.42,
          O: 0.42,
          H: 0.27,
          Cl: 0.46,
        };

        const scaleFactor = m.targetId === 'DIAMOND' ? 0.68 : 0.82;
        const vectors: THREE.Vector3[] = [];
        spec.atoms.forEach((a, i) => {
          const vec = new THREE.Vector3(a.x, a.y, a.z).multiplyScalar(scaleFactor);
          vectors.push(vec);
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(atomRadii[a.symbol] ?? 0.38, 22, 18),
            new THREE.MeshPhysicalMaterial({
              color: atomColors[a.symbol] ?? 0x7c3aed,
              roughness: 0.22,
              metalness: 0.15,
              clearcoat: 0.85,
            }),
          );
          sphere.position.copy(vec);
          sphere.userData = { targetId: `atom-${i}`, labelKk: `${a.symbol} атомы` };
          interactables.push(sphere);
          molGroup.add(sphere);
        });

        const bondMat = new THREE.MeshStandardMaterial({
          color: 0xcbd5e1,
          roughness: 0.28,
          metalness: 0.55,
        });

        spec.bonds.forEach((b, idx) => {
          if (idx < m.connectedBondCount) {
            const grp = buildBondBetweenPoints(vectors[b.from], vectors[b.to], b.order, bondMat);
            molGroup.add(grp);
          } else {
            // Dashed / translucent preview bond slot
            const previewMat = new THREE.MeshBasicMaterial({
              color: 0x06b6d4,
              transparent: true,
              opacity: 0.22,
            });
            const grp = buildBondBetweenPoints(vectors[b.from], vectors[b.to], 1, previewMat);
            molGroup.add(grp);
          }
        });

        stageRoot.add(molGroup);
      }

      // ----------------------------------------------------------------------
      // ENGINE 4: THERMAL BOILING & COOLING CURVE
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'thermal' && snap.thermal) {
        const th = snap.thermal;
        const scaleTex = createBeakerScaleTexture(200);
        const readoutTex = createScaleLabelTexture([
          th.mode === 'boiling' ? 'ТЕРМОМЕТР' : 'САЛҚЫНДАУ',
          `${th.tempC} °C`,
        ]);
        disposableTextures.push(scaleTex, readoutTex);

        const tripod = buildTripodWithGauze();
        tripod.position.set(0, 0, 0);
        stageRoot.add(tripod);

        if (th.mode === 'boiling') {
          const burner = buildAlcoholBurnerGroup();
          burner.flameGroup.visible = th.heaterOn;
          if (th.heaterOn) {
            burner.flameGroup.scale.setScalar(0.75 + th.heatPower * 0.18);
            flameRefs.push(burner.flameGroup);
          }
          stageRoot.add(burner.group);
        } else {
          // Ice bath dish under beaker
          const bath = new THREE.Mesh(
            new THREE.CylinderGeometry(1.15, 1.05, 0.35, 24),
            new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 }),
          );
          bath.position.y = 1.48;
          stageRoot.add(bath);
        }

        const beaker = buildGlassBeakerGroup(0.65, 1.4, isSoftwareGl, scaleTex);
        beaker.group.position.set(0, 1.34, 0);
        beaker.liquidMat.color.setHex(th.mode === 'boiling' ? 0x7dd3fc : th.tempC <= 54 ? 0xf8fafc : 0xfef3c7);
        stageRoot.add(beaker.group);

        if (th.bubblesIntensity > 0) {
          addBubbleStream(beaker.group, 0, 0.18, 0.85, 0.42, th.bubblesIntensity, 0xffffff);
        }

        // 3D Thermometer stem & rising mercury column
        const thermStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, 1.9, 12),
          makeGlassMaterial(isSoftwareGl, 0xffffff, 0.5),
        );
        thermStem.position.set(0.18, 2.35, 0);
        stageRoot.add(thermStem);

        const mercuryH = THREE.MathUtils.clamp((th.tempC / 100) * 1.45, 0.2, 1.55);
        const mercury = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, mercuryH, 10),
          new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        );
        mercury.position.set(0.18, 1.5 + mercuryH * 0.5, 0);
        stageRoot.add(mercury);

        // Digital thermometer display block next to tripod
        const disp = new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 0.72, 0.14),
          new THREE.MeshStandardMaterial({ map: readoutTex, roughness: 0.35 }),
        );
        disp.position.set(1.75, 0.75, 0.2);
        stageRoot.add(disp);
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 5: ACID-BASE pH & INDICATORS
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'ph_indicators' && snap.ph) {
        const ph = snap.ph;
        const activeSample = ph.samples.find((s) => s.id === ph.selectedSampleId) ?? ph.samples[0];
        const meterTex = createScaleLabelTexture([
          activeSample.formula,
          `pH ${activeSample.measuredWithMeter ? activeSample.truePh.toFixed(1) : '--.-'}`,
        ]);
        disposableTextures.push(meterTex);

        ph.samples.forEach((samp, idx) => {
          const x = -2.1 + idx * 1.4;
          const b = buildGlassBeakerGroup(0.46, 1.15, isSoftwareGl);
          b.group.position.set(x, 0, 0.15);
          b.liquidMat.color.set(samp.solutionColorHex);
          b.group.userData = { targetId: samp.id, labelKk: samp.nameKk };
          interactables.push(b.group);
          stageRoot.add(b.group);

          if (samp.id === ph.selectedSampleId) {
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(0.54, 0.03, 8, 24),
              new THREE.MeshBasicMaterial({ color: 0x06b6d4 }),
            );
            ring.rotation.x = Math.PI / 2;
            ring.position.set(x, 0.03, 0.15);
            stageRoot.add(ring);

            // pH Probe dipped into active beaker
            const probe = new THREE.Mesh(
              new THREE.CylinderGeometry(0.035, 0.035, 1.45, 10),
              new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.5 }),
            );
            probe.position.set(x + 0.12, 1.0, 0.15);
            stageRoot.add(probe);
          }
        });

        const phBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.85, 0.45),
          new THREE.MeshStandardMaterial({ map: meterTex, roughness: 0.3 }),
        );
        phBox.position.set(0, 2.0, -0.75);
        stageRoot.add(phBox);
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 6: REACTION BENCH / CONSERVATION OF MASS / METALS
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'reaction_bench' && snap.reactionBench) {
        const rb = snap.reactionBench;

        if (rb.variant === 'conservation_mass_8') {
          const massTex = createScaleLabelTexture([
            rb.sealedSystem ? 'ЖАБЫҚ ЖҮЙЕ' : 'АШЫҚ ЖҮЙЕ',
            `${rb.massAfterG.toFixed(2)} г`,
          ]);
          disposableTextures.push(massTex);

          // Analytical Digital Balance Chassis
          const chassis = new THREE.Mesh(
            new THREE.BoxGeometry(2.3, 0.48, 1.85),
            new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.35, metalness: 0.25 }),
          );
          chassis.position.set(0, 0.24, 0);
          stageRoot.add(chassis);

          const display = new THREE.Mesh(
            new THREE.PlaneGeometry(1.4, 0.42),
            new THREE.MeshBasicMaterial({ map: massTex }),
          );
          display.position.set(0, 0.26, 0.94);
          stageRoot.add(display);

          const pan = new THREE.Mesh(
            new THREE.CylinderGeometry(0.82, 0.82, 0.08, 28),
            new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.85 }),
          );
          pan.position.set(0, 0.52, -0.1);
          stageRoot.add(pan);

          // Conical Flask on Balance Pan
          const v = rb.vessels[0];
          const rig = buildGlassBeakerGroup(0.62, 1.45, isSoftwareGl);
          rig.group.position.set(0, 0.56, -0.1);
          rig.liquidMat.color.set(v.liquidColorHex);
          if (v.bubblesIntensity > 0) {
            addBubbleStream(rig.group, 0, 0.2, 0.85, 0.38, v.bubblesIntensity, 0xffffff);
          }

          if (rb.sealedSystem) {
            const stopper = new THREE.Mesh(
              new THREE.CylinderGeometry(0.55, 0.48, 0.24, 20),
              new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }),
            );
            stopper.position.y = 1.42;
            rig.group.add(stopper);
          }

          rig.group.userData = { targetId: v.id, labelKk: v.labelKk };
          interactables.push(rig.group);
          stageRoot.add(rig.group);
          return;
        }

        // Multi-vessel rack / beakers
        const n = rb.vessels.length;
        const spacing = n <= 2 ? 2.2 : n === 3 ? 1.8 : 1.4;
        const startX = -((n - 1) * spacing) / 2;
        rb.vessels.forEach((v, idx) => {
          const x = startX + idx * spacing;
          const b = buildGlassBeakerGroup(0.48, 1.35, isSoftwareGl);
          b.group.position.set(x, 0, 0.1);
          b.liquidMat.color.set(v.liquidColorHex);

          if (v.solidCoatingColorHex) {
            const strip = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, 1.05, 0.05),
              new THREE.MeshStandardMaterial({
                color: new THREE.Color(v.solidCoatingColorHex),
                roughness: 0.35,
                metalness: 0.75,
              }),
            );
            strip.position.set(0, 0.65, 0);
            strip.rotation.z = 0.18;
            b.group.add(strip);
          }

          if (v.precipitateColorHex) {
            const ppt = new THREE.Mesh(
              new THREE.CylinderGeometry(0.41, 0.38, 0.24, 18),
              new THREE.MeshStandardMaterial({
                color: new THREE.Color(v.precipitateColorHex),
                roughness: 0.75,
              }),
            );
            ppt.position.y = 0.16;
            b.group.add(ppt);
          }

          if (v.bubblesIntensity > 0) {
            addBubbleStream(b.group, 0, 0.2, 0.85, 0.28, v.bubblesIntensity, 0xffffff);
          }

          if (v.id === rb.selectedSlotId) {
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(0.56, 0.03, 8, 24),
              new THREE.MeshBasicMaterial({ color: 0x06b6d4 }),
            );
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.02;
            b.group.add(ring);
          }

          b.group.userData = { targetId: v.id, labelKk: v.labelKk };
          interactables.push(b.group);
          stageRoot.add(b.group);
        });
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 7: KINETICS & CATALYSIS (FLASK + MOVING GAS SYRINGE)
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'kinetics' && snap.kinetics) {
        const k = snap.kinetics;
        const kTex = createScaleLabelTexture([
          `T=${k.temperatureC}°C · ${k.hasCatalyst ? '+MnO₂' : 'Катализ жоқ'}`,
          `V(O₂): ${k.gasVolumeMl.toFixed(1)} мл`,
        ]);
        disposableTextures.push(kTex);

        // Stirrer plate
        const plate = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 0.3, 1.55),
          new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.35, metalness: 0.25 }),
        );
        plate.position.set(-1.1, 0.15, 0);
        stageRoot.add(plate);

        const flask = buildGlassBeakerGroup(0.65, 1.45, isSoftwareGl);
        flask.group.position.set(-1.1, 0.3, 0);
        flask.liquidMat.color.setHex(k.hasCatalyst ? 0x64748b : 0xe0f2fe);
        if (k.gasVolumeMl > 0 || k.running) {
          addBubbleStream(flask.group, 0, 0.2, 0.9, 0.38, Math.min(1, k.rateRelative / 3), 0xffffff);
        }
        stageRoot.add(flask.group);

        // Rubber stopper + horizontal gas tube to graduated gas syringe
        const stopper = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.48, 0.2, 18),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }),
        );
        stopper.position.set(-1.1, 1.72, 0);
        stageRoot.add(stopper);

        const tubePts = [
          new THREE.Vector3(-1.1, 1.82, 0),
          new THREE.Vector3(-1.1, 2.25, 0),
          new THREE.Vector3(0.4, 2.25, 0),
          new THREE.Vector3(0.4, 1.55, 0),
        ];
        const curve = new THREE.CatmullRomCurve3(tubePts);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 24, 0.045, 8, false),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 }),
        );
        stageRoot.add(tube);

        // Gas syringe barrel + moving plunger
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 1.85, 20),
          makeGlassMaterial(isSoftwareGl),
        );
        barrel.rotation.z = -Math.PI / 2;
        barrel.position.set(1.35, 1.55, 0);
        stageRoot.add(barrel);

        const plungerShift = Math.min(1.4, (k.gasVolumeMl / 160) * 1.4);
        const plunger = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 1.3, 14),
          new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.25, metalness: 0.4 }),
        );
        plunger.rotation.z = -Math.PI / 2;
        plunger.position.set(1.35 + plungerShift, 1.55, 0);
        stageRoot.add(plunger);

        const readoutBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.8, 0.2),
          new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.3 }),
        );
        readoutBox.position.set(1.4, 0.5, 0.35);
        stageRoot.add(readoutBox);
        return;
      }

      // ----------------------------------------------------------------------
      // ENGINE 8: ELECTROCHEMISTRY GALVANIC CELL (Zn | Zn²⁺ || Cu²⁺ | Cu)
      // ----------------------------------------------------------------------
      if (snap.engineKind === 'electrochem' && snap.electrochem) {
        const ec = snap.electrochem;
        const pair = ELECTROCHEM_PAIRS[ec.pairId] ?? ELECTROCHEM_PAIRS['Zn-Cu'];
        const voltTex = createScaleLabelTexture([
          `ЭҚК (${pair.anodeMetal}|${pair.cathodeMetal})`,
          `${ec.measuredVoltageV > 0 ? `+${ec.measuredVoltageV.toFixed(3)}` : '0.000'} В`,
        ]);
        disposableTextures.push(voltTex);

        // Anode half-cell (Left)
        const leftBeaker = buildGlassBeakerGroup(0.68, 1.45, isSoftwareGl);
        leftBeaker.group.position.set(-1.65, 0, 0.1);
        leftBeaker.liquidMat.color.setHex(0xe0f2fe);
        stageRoot.add(leftBeaker.group);

        const anodePlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1.45, 0.42),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(pair.anodeColorHex),
            roughness: 0.28,
            metalness: 0.8,
          }),
        );
        anodePlate.position.set(-1.92, 0.92, 0.1);
        stageRoot.add(anodePlate);

        // Cathode half-cell (Right)
        const rightBeaker = buildGlassBeakerGroup(0.68, 1.45, isSoftwareGl);
        rightBeaker.group.position.set(1.65, 0, 0.1);
        rightBeaker.liquidMat.color.setHex(0x3b82f6);
        stageRoot.add(rightBeaker.group);

        const cathodePlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1.45, 0.42),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(pair.cathodeColorHex),
            roughness: 0.25,
            metalness: 0.85,
          }),
        );
        cathodePlate.position.set(1.92, 0.92, 0.1);
        stageRoot.add(cathodePlate);

        // Salt Bridge (KCl U-tube)
        if (ec.saltBridgeInserted) {
          const bridgeCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.35, 0.72, 0.1),
            new THREE.Vector3(-1.35, 1.92, 0.1),
            new THREE.Vector3(0, 2.08, 0.1),
            new THREE.Vector3(1.35, 1.92, 0.1),
            new THREE.Vector3(1.35, 0.72, 0.1),
          ]);
          const bridge = new THREE.Mesh(
            new THREE.TubeGeometry(bridgeCurve, 28, 0.11, 12, false),
            new THREE.MeshPhysicalMaterial({
              color: 0xf8fafc,
              transparent: true,
              opacity: 0.78,
              roughness: 0.15,
            }),
          );
          stageRoot.add(bridge);
        }

        // Digital Voltmeter unit centered behind cells
        const voltmeter = new THREE.Mesh(
          new THREE.BoxGeometry(1.65, 0.9, 0.5),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.4 }),
        );
        voltmeter.position.set(0, 0.45, -0.9);
        stageRoot.add(voltmeter);

        const voltScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(1.45, 0.68),
          new THREE.MeshBasicMaterial({ map: voltTex }),
        );
        voltScreen.position.set(0, 0.47, -0.64);
        stageRoot.add(voltScreen);

        if (ec.circuitClosed) {
          const blackWire = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.92, 1.66, 0.1),
            new THREE.Vector3(-1.4, 2.35, -0.35),
            new THREE.Vector3(-0.45, 0.92, -0.85),
          ]);
          const redWire = new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.92, 1.66, 0.1),
            new THREE.Vector3(1.4, 2.35, -0.35),
            new THREE.Vector3(0.45, 0.92, -0.85),
          ]);
          stageRoot.add(
            new THREE.Mesh(
              new THREE.TubeGeometry(blackWire, 20, 0.035, 8, false),
              new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
            ),
          );
          stageRoot.add(
            new THREE.Mesh(
              new THREE.TubeGeometry(redWire, 20, 0.035, 8, false),
              new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }),
            ),
          );
        }
      }
    }

    function rebuildAndRender() {
      rebuildStage();
      controls.update();
      renderer.render(scene, camera);
    }

    rebuildRef.current = rebuildAndRender;
    renderNowRef.current = () => {
      controls.update();
      renderer.render(scene, camera);
    };
    rebuildAndRender();

    // Pointer Raycasting for clicking 3D vessels/tubes/atoms
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastMove = 0;

    function findTargetFromHit(obj: THREE.Object3D | null): { targetId?: string; labelKk?: string } | null {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData && cur.userData.targetId) {
          return cur.userData as { targetId?: string; labelKk?: string };
        }
        cur = cur.parent;
      }
      return null;
    }

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 70) return;
      lastMove = now;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      if (hits.length > 0) {
        const found = findTargetFromHit(hits[0].object);
        renderer.domElement.style.cursor = 'pointer';
        setHoveredLabel(found?.labelKk ?? null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      if (hits.length > 0) {
        const found = findTargetFromHit(hits[0].object);
        if (found?.targetId) {
          onSelectRef.current?.(found.targetId);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const rw = Math.max(container.clientWidth, 1);
      const rh = Math.max(container.clientHeight, 1);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    const sizeObserver = new ResizeObserver(handleResize);
    sizeObserver.observe(container);
    handleResize();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let simT = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let polls = 0;
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          polls += 1;
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED && polls < 8) {
            gl.flush();
            frameId = window.setTimeout(poll, 12);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 12);
      } else {
        frameId = window.setTimeout(cb, 85);
      }
    }

    function animateFrame() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      simT += dt;

      if (camCmdRef.current.active) {
        const alpha = 1 - Math.exp(-7 * dt);
        camera.position.lerp(camCmdRef.current.pos, alpha);
        controls.target.lerp(camCmdRef.current.target, alpha);
        if (camera.position.distanceTo(camCmdRef.current.pos) < 0.04) {
          camera.position.copy(camCmdRef.current.pos);
          controls.target.copy(camCmdRef.current.target);
          camCmdRef.current.active = false;
        }
      }

      for (const b of bubbleMeshes) {
        b.mesh.position.y += dt * b.speed;
        if (b.mesh.position.y > b.maxY) {
          b.mesh.position.y = b.baseY;
        }
      }

      for (const fl of flameRefs) {
        const flicker = 1 + Math.sin(simT * 14) * 0.08;
        fl.scale.y = flicker;
      }

      for (const sp of dynamicSpinners) {
        sp.rotation.y += dt * 0.45;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animateFrame);
      } else {
        frameId = requestAnimationFrame(animateFrame);
      }
    }

    // Immediate first frame so screenshots never capture blank canvas
    renderer.render(scene, camera);
    animateFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      sizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      controls.dispose();
      clearStage();
      benchTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="lab-3d-workbench"
      data-engine={snapshot.engineKind}
      className="relative w-full h-full min-h-[430px] sm:min-h-[490px] bg-[#F3EFFC] rounded-xl overflow-hidden border border-[#DDD6FE]"
    >
      <div
        ref={mountRef}
        className="w-full h-full min-h-[430px] sm:min-h-[490px] cursor-grab active:cursor-grabbing"
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FAF9FE]/95 p-6 text-center">
          <div className="max-w-sm space-y-2">
            <p className="font-display font-bold text-[#2E1065]">3D зертхана қолжетімсіз</p>
            <p className="text-sm text-[#4C3D70]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Top-Left Compact 360 Navigation Hint */}
      <div className="pointer-events-none absolute top-3 left-3 bg-white/95 border border-[#DDD6FE] rounded-lg px-3 py-1.5 shadow-xs text-[11px] font-medium text-[#2E1065]">
        <span>360° айналдыру · Зум · Нысанды басып таңдаңыз</span>
        {hoveredLabel && (
          <div className="text-[#0891B2] font-bold mt-0.5">{hoveredLabel}</div>
        )}
      </div>

      {/* Bottom Camera Presets Dock (No backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-white/95 border border-[#DDD6FE] rounded-lg p-1 shadow-xs">
        <Camera className="w-3.5 h-3.5 text-[#4C1D95] ml-1.5 hidden sm:block" />
        {(
          [
            ['overview', 'Жалпы 360°'],
            ['closeup', 'Жақыннан'],
            ['top', 'Жоғарыдан'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyCamera(id)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              camPreset === id
                ? 'bg-[#4C1D95] text-white'
                : 'text-[#4C3D70] hover:bg-[#F4F1FC]'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => applyCamera('overview')}
          aria-label="Камераны қалпына келтіру"
          className="p-1.5 rounded-md text-[#4C3D70] hover:bg-[#F4F1FC] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
