/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Award, CheckCircle2, ChevronRight, Eye, FileText, FlaskConical, Play, RefreshCw, RotateCcw, ShieldAlert, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { OlympiadGrade } from '../../data/olympiadBank';

interface OlympiadLabSimProps {
  grade: OlympiadGrade;
  levelLabel: string;
  onCompleteLab: (score: number) => void;
  onBack: () => void;
}

export function OlympiadLabSim({ grade, levelLabel, onCompleteLab, onBack }: OlympiadLabSimProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  // Interaction states
  const [selectedApparatus, setSelectedApparatus] = useState<string>('Эрленмейер колбасы (250 мл)');
  const [selectedReagent1, setSelectedReagent1] = useState<string>('Мырыш түйіршіктері (Zn)');
  const [selectedReagent2, setSelectedReagent2] = useState<string>('Сұйылтылған тұз қышқылы (HCl)');
  const [reagentAmount, setReagentAmount] = useState<string>('10 мл');

  // Scientific workflow states (10 steps)
  const [researchGoal, setResearchGoal] = useState<string>('Мырыш металлының сұйылтылған тұз қышқылымен әрекеттесуін зерттеу және сутек газын алу.');
  const [hypothesis, setHypothesis] = useState<string>('');
  const [isReactionStarted, setIsReactionStarted] = useState<boolean>(false);
  const [observationText, setObservationText] = useState<string>('');
  const [molecularEq, setMolecularEq] = useState<string>('Zn + 2HCl → ZnCl₂ + H₂↑');
  const [ionicEq, setIonicEq] = useState<string>('Zn⁰ + 2H⁺ → Zn²⁺ + H₂↑');
  const [analysisNotes, setAnalysisNotes] = useState<string>('');
  const [conclusion, setConclusion] = useState<string>('');
  const [rubricScore, setRubricScore] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Camera zoom level state for UI buttons
  const cameraZoomRef = useRef<number>(8);

  // Three.js 360-degree scene setup
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const width = currentMount.clientWidth;
    const height = currentMount.clientHeight || 420;

    const scene = new THREE.Scene();
    // Bright, realistic scientific laboratory environment background (clean white & soft lavender)
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.5, cameraZoomRef.current);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    currentMount.appendChild(renderer.domElement);

    // Bright Professional Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const lavenderLight = new THREE.PointLight(0xc084fc, 1.5, 40);
    lavenderLight.position.set(-5, 5, -3);
    scene.add(lavenderLight);

    // Master Group for 360-degree orbit rotation
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 1. Detailed Laboratory Workbench (White/Lavender polished surface)
    const benchGeo = new THREE.BoxGeometry(8, 0.5, 4);
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.1 });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0, -1.75, 0);
    bench.receiveShadow = true;
    masterGroup.add(bench);

    // Workbench rim / edge
    const rimGeo = new THREE.BoxGeometry(8.1, 0.1, 4.1);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(0, -1.52, 0);
    masterGroup.add(rim);

    // 2. Reagent Shelf at the back
    const shelfGeo = new THREE.BoxGeometry(7.5, 0.2, 1.2);
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const shelf = new THREE.Mesh(shelfGeo, shelfMat);
    shelf.position.set(0, 1.5, -1.5);
    masterGroup.add(shelf);

    // 3D Reagent Bottles on shelf
    const bottleGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.7, 32);
    const bottleMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, opacity: 0.9, transparent: true, roughness: 0.1 });
    
    [-2.2, -1.1, 0, 1.1, 2.2].forEach((xPos, idx) => {
      const bMesh = new THREE.Mesh(bottleGeo, bottleMat);
      bMesh.position.set(xPos, 1.95, -1.5);
      masterGroup.add(bMesh);

      // Colored liquid inside bottle
      const liqColors = [0x38bdf8, 0xf43f5e, 0x0284c7, 0x10b981, 0xc084fc];
      const liqGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.5, 32);
      const liqMat = new THREE.MeshStandardMaterial({ color: liqColors[idx % liqColors.length], roughness: 0.2 });
      const liqMesh = new THREE.Mesh(liqGeo, liqMat);
      liqMesh.position.set(xPos, 1.85, -1.5);
      masterGroup.add(liqMesh);
    });

    // 3. Main Reaction Vessel (Erlenmeyer Flask / Beaker on workbench)
    const flaskGroup = new THREE.Group();
    flaskGroup.position.set(0, -0.6, 0);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.92,
      thickness: 0.6,
      transparent: true,
      opacity: 0.85,
    });

    // Erlenmeyer bottom cone
    const coneGeo = new THREE.ConeGeometry(0.9, 1.4, 32);
    const cone = new THREE.Mesh(coneGeo, glassMat);
    cone.position.set(0, -0.3, 0);
    flaskGroup.add(cone);

    // Flask neck
    const neckGeo = new THREE.CylinderGeometry(0.3, 0.35, 0.8, 32);
    const neck = new THREE.Mesh(neckGeo, glassMat);
    neck.position.set(0, 0.7, 0);
    flaskGroup.add(neck);

    // Liquid inside flask
    const flaskLiqGeo = new THREE.CylinderGeometry(0.75, 0.85, 0.9, 32);
    const flaskLiqMat = new THREE.MeshStandardMaterial({
      color: isReactionStarted ? 0xbae6fd : 0xe0f2fe,
      roughness: 0.2,
      transparent: true,
      opacity: 0.8,
    });
    const flaskLiq = new THREE.Mesh(flaskLiqGeo, flaskLiqMat);
    flaskLiq.position.set(0, -0.45, 0);
    flaskGroup.add(flaskLiq);

    // Zinc granules inside flask bottom
    const zincGeo = new THREE.DodecahedronGeometry(0.12);
    const zincMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
    for (let i = 0; i < 6; i++) {
      const z = new THREE.Mesh(zincGeo, zincMat);
      z.position.set((Math.random() - 0.5) * 0.5, -0.85 + Math.random() * 0.1, (Math.random() - 0.5) * 0.5);
      flaskGroup.add(z);
    }

    // Hydrogen gas bubbles (H2 upflow when reaction started)
    const bubbles: THREE.Mesh[] = [];
    if (isReactionStarted) {
      const bubbleGeo = new THREE.SphereGeometry(0.06, 16, 16);
      const bubbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, roughness: 0.1 });
      for (let i = 0; i < 20; i++) {
        const bub = new THREE.Mesh(bubbleGeo, bubbleMat);
        bub.position.set((Math.random() - 0.5) * 0.6, -0.6 + Math.random() * 1.2, (Math.random() - 0.5) * 0.6);
        flaskGroup.add(bub);
        bubbles.push(bub);
      }
    }

    masterGroup.add(flaskGroup);

    // Mouse / Touch 360-degree orbit rotation listeners
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let cameraAngle = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      cameraAngle += deltaX * 0.01;
      masterGroup.rotation.y = cameraAngle;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (!isDragging) {
        masterGroup.rotation.y = elapsedTime * 0.1;
      }

      // Animate bubbles if reaction started
      if (isReactionStarted) {
        bubbles.forEach((bub, idx) => {
          bub.position.y += 0.015;
          if (bub.position.y > 0.8) {
            bub.position.y = -0.6;
          }
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElem.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isReactionStarted]);

  const handleStartReaction = () => {
    if (!hypothesis.trim()) {
      alert('Тәжірибе жүргізбес бұрын «Болжам» өрісін толтырыңыз!');
      return;
    }
    setIsReactionStarted(true);
    setObservationText('Мырыш түйіршіктері қышқылға түскен сәтте белсенді түрде көпіршіктер (сутек газы H₂↑) бөліне бастады, мырыш біртіндеп еріді.');
    setAnalysisNotes('Реакция экзотермиялық сипатта жүріп жатыр, түзілген газ иіссіз және түссіз.');
    setConclusion('Болжам толығымен расталды: металл пен қышқыл әрекеттесіп тұз бен сутек газын түзеді.');
  };

  const handleSubmitReport = () => {
    let score = 0;
    if (hypothesis.trim().length > 5) score += 20;
    if (isReactionStarted) score += 30;
    if (molecularEq.trim().length > 5) score += 25;
    if (conclusion.trim().length > 5) score += 25;

    setRubricScore(score);
    setIsSubmitted(true);
    onCompleteLab(score);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Breadcrumb */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#4C1D95] font-semibold">
            <span>CHEM OLYMPIAD</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <span>{grade}-сынып</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <span>{levelLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <span className="text-[#0891B2]">II ТУР — 3D ВИРТУАЛДЫ ЗЕРТХАНА (ЗІНҚ ЖӘНЕ ҚЫШҚЫЛ)</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            №2 Тәжірибе: Сутек газын алу және металдардың белсенділік қатарын зерттеу
          </h1>
          <p className="text-sm text-[#5B4D7A] max-w-3xl">
            {researchGoal}
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer self-start"
        >
          ← Теориялық турға қайту
        </button>
      </div>

      {/* Main 3-Column Layout: Left (Inventory), Center (3D Lab Scene), Right (Notebook) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Instructions & Equipment Inventory */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#4C1D95] font-semibold text-xs uppercase tracking-wider">
              <FlaskConical className="w-4 h-4 text-[#0891B2]" />
              <span>Құрал-жабдықтар мен Реактивтер</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#2E1065]">3. Құрал-жабдықты таңдау:</label>
              <select
                value={selectedApparatus}
                onChange={(e) => setSelectedApparatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#170F2B]"
              >
                <option value="Эрленмейер колбасы (250 мл)">Эрленмейер колбасы (250 мл)</option>
                <option value="Стакан (250 мл)">Стакан (250 мл)</option>
                <option value="Реакциялық пробирка">Реакциялық пробирка</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#2E1065]">4. Реактивтерді таңдау:</label>
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-xl border border-[#0891B2] bg-cyan-50/50 text-xs font-semibold text-[#0891B2] flex items-center justify-between">
                  <span>{selectedReagent1}</span>
                  <span className="font-mono text-[10px]">Zn (қатты)</span>
                </div>
                <div className="p-2.5 rounded-xl border border-[#0891B2] bg-cyan-50/50 text-xs font-semibold text-[#0891B2] flex items-center justify-between">
                  <span>{selectedReagent2}</span>
                  <span className="font-mono text-[10px]">10% HCl</span>
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-[#F1ECF9]">
              <div className="text-xs font-mono font-bold text-[#B45309]">ҚАУІПСІЗДІК ТЕХНИКАСЫ:</div>
              <p className="text-[11px] text-[#5B4D7A] leading-relaxed bg-amber-50 border border-amber-200 p-3 rounded-xl">
                Тұз қышқылы теріге тисе күйдіреді. Қорғаныс қолғабы мен көзілдірікті қолданыңыз.
              </p>
            </div>
          </div>
        </div>

        {/* Center Column: Bright 3D Laboratory Scene */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F1ECF9] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#4C1D95]" />
                <span className="font-display font-bold text-base text-[#170F2B]">
                  360° Виртуалды зертхана (Жарқын 3D орта)
                </span>
              </div>
              <span className="text-xs font-mono text-[#0891B2] bg-cyan-50 border border-cyan-200 px-3 py-1 rounded-lg">
                {isReactionStarted ? 'Реакция жүруде: Zn + 2HCl → ZnCl₂ + H₂↑' : 'Дайын күй'}
              </span>
            </div>

            {/* 3D Canvas */}
            <div
              ref={mountRef}
              className="w-full h-[380px] rounded-xl overflow-hidden border border-[#DDD6FE] relative shadow-inner cursor-grab active:cursor-grabbing bg-slate-50"
            >
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] font-mono text-[#4C1D95] border border-[#DDD6FE] shadow-sm">
                Тінтуірмен сүйреп 360° бұрыңыз | Зертханалық үстел және колба
              </div>
            </div>

            {!isReactionStarted ? (
              <button
                type="button"
                onClick={handleStartReaction}
                className="w-full py-3.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-semibold hover:bg-[#0e7490] cursor-pointer shadow-md flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>5. Тәжірибе жүргізу (Қышқылды құю және реакцияны бастау)</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center justify-between">
                <span>Реакция сәтті аяқталды! Газ көпіршіктері түзіліп, мырыш еріді.</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Experiment Controls & Observation Notebook */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-[#4C1D95] font-semibold text-xs uppercase tracking-wider">
              <FileText className="w-4 h-4 text-[#4C1D95]" />
              <span>Зертханалық журнал (10 қадам)</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2E1065]">2. Болжам (Тәжірибе алдында):</label>
                <input
                  type="text"
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="Мысалы: Мырыш қышқылмен әрекеттесіп сутек газын бөледі..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2E1065]">6. Бақылау нәтижесі:</label>
                <textarea
                  rows={2}
                  value={observationText}
                  onChange={(e) => setObservationText(e.target.value)}
                  placeholder="Тәжірибе кезіндегі өзгерістерді жазыңыз..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2E1065]">7. Реакция теңдеуі:</label>
                <input
                  type="text"
                  value={molecularEq}
                  onChange={(e) => setMolecularEq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2E1065]">8–9. Талдау және Қорытынды:</label>
                <input
                  type="text"
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Қорытынды жазыңыз..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                />
              </div>

              {isSubmitted ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center justify-between">
                  <span>10. Рубрика бағасы: {rubricScore} / 100 ұпай</span>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitReport}
                  className="w-full py-3 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  <span>10. Есепті тапсыру және бағалау</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-[#6B5B8D] font-mono pt-4 border-t border-[#E5DDF7]">
        © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.
      </div>
    </div>
  );
}
