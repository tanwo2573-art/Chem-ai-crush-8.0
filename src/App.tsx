/* © 2026 CHEM AI CRUSH 10.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { lazy, Suspense, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Chem81AccessPanel } from './auth/Chem81AccessPanel';
import { Chem81AssessmentPanel } from './auth/Chem81AssessmentPanel';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { OverviewHub } from './components/OverviewHub';
import { SystemRoadmapView } from './components/SystemRoadmapView';
import { AtomConstructorWorkspace } from './components/atom3d/AtomConstructorWorkspace';
import { ChemLab360Workspace } from './components/lab360/ChemLab360Workspace';
import { PeriodicTableWorkspace } from './components/periodic/PeriodicTableWorkspace';
import { CalculatorsWorkspace } from './components/calculators/CalculatorsWorkspace';
import { AcademyWorkspace } from './components/academy/AcademyWorkspace';
import { EbqInclusiveWorkspace } from './components/ebq/EbqInclusiveWorkspace';
import { UntPracticeWorkspace } from './components/unt/UntPracticeWorkspace';
import { OlympiadWorkspace } from './components/olympiad/OlympiadWorkspace';
import { TeacherCommandWorkspace } from './components/teacher/TeacherCommandWorkspace';
import { ChemQuestWorkspace } from './components/quest/ChemQuestWorkspace';
import { AuthorProfilePage } from './components/AuthorProfilePage';
import { CopyrightPolicyPage } from './components/CopyrightPolicyPage';
import { PLATFORM_SYSTEMS, type SystemId } from './data/platformSystems';

import { learningModule } from './data/learningModules';

const Learning = lazy(()=>import('./v9/Learning'));

function DefenseConsole({open,exit}:{open:(r:ActiveRoute,m?:string)=>void;exit:()=>void}) {
 const [choice,choose]=useState('');
 const [parts,select]=useState<string[]>([]);
 const [visited,visit]=useState(false);
 const [evidence,show]=useState(false);
 const [final,finish]=useState(false);
 const [running,run]=useState(false);
 const [seconds,tick]=useState(360);
 useEffect(()=>{if(!running||seconds===0)return;const t=window.setTimeout(()=>tick(s=>s-1),1000);return()=>window.clearTimeout(t)},[running,seconds]);
 const say=(s:string)=>{if('speechSynthesis' in window){window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='kk-KZ';window.speechSynthesis.speak(u)}};
 const energy=(choice?20:0)+parts.length*8+(visited?20:0)+(evidence?20:0);
 const names=['Теория','Модель','Тәжірибе','Талдау','Кері байланыс'];
 return <section style={{background:'radial-gradient(ellipse at top,#4434a0,#101032 70%)',color:'white',padding:'clamp(16px,3vw,40px)',minHeight:'80vh',borderRadius:24}}>
 <div className="flex flex-wrap items-center justify-between gap-3"><strong>CHEM AI CRUSH · 119 LIVE</strong><button onClick={()=>run(!running)}>{running?'Ⅱ':'▶'} {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</button><button onClick={exit}>Жабу ×</button></div>
 <h1 style={{fontSize:'clamp(26px,4vw,54px)',fontWeight:900,color:'#ffe08a'}}>Болашақ білімінің зертханасы</h1>
 <p>Нұрахмет Таңшолпан Серікқызы · 119 — педагогикалық символ</p>
 <progress value={energy} max={100} style={{width:'100%',height:20,accentColor:'#ffd15c'}}/><p>Энергия: {energy}%</p>
 <div className="grid md:grid-cols-2 gap-5 mt-5">
 <div style={{border:'1px solid #71d9ff',borderRadius:24,padding:20,background:'#211d58'}}><h2 className="text-xl font-bold">🤖 CHEMI · Құпия миссия</h2><button onClick={()=>say('Сәлеметсіздер ме! Болашақ мектебінің қандай мәселесін бірге шешеміз?')}>🔊 CHEMI сөйлесін</button><p>Қай мәселені бірге шешеміз?</p><div className="flex flex-wrap gap-2">{['Күрделі ұғымдар','Зертхана тапшылығы','Қызығушылықтың төмендеуі'].map(x=><button key={x} aria-pressed={choice===x} onClick={()=>choose(x)} style={{padding:12,borderRadius:16,background:choice===x?'#9a6400':'#384a91'}}>{x}</button>)}</div>{choice&&<p className="mt-3">Таңдау: {choice}. Шешімін нақты оқу әрекеті арқылы зерттейміз.</p>}</div>
 <div style={{border:'1px solid #71d9ff',borderRadius:24,padding:20,background:'#211d58'}}><h2 className="text-xl font-bold">⚛ 119 FORMULA · {parts.length}/5</h2><div style={{display:'flex',flexWrap:'wrap',gap:10,alignItems:'center',justifyContent:'center',padding:16}}>{names.map(x=><button key={x} aria-pressed={parts.includes(x)} onClick={()=>select(p=>p.includes(x)?p:p.concat(x))} style={{borderRadius:30,padding:14,background:parts.includes(x)?'#9a6400':'#384a91'}}>{parts.includes(x)?'✓ ':''}{x}</button>)}</div><p>{parts.length===5?'Модель толық жиналды!':'Бес құрамдасты белсендіріңіз.'}</p></div>
 <div style={{border:'1px solid #71d9ff',borderRadius:24,padding:20,background:'#211d58'}}><h2 className="text-xl font-bold">🔬 Нақты зерттеу порталдары</h2><p>Қазылар бір бағытты таңдайды. Тапсырмадан кейін қорғау пультіне оралыңыз.</p><div className="flex flex-wrap gap-3 mt-3">{([['lab360','360° зертхана'],['learning','Молекула 3D'],['quest','Ойын миссиясы'],['academy','Академия']] as const).map(([r,label])=><button key={r} style={{padding:12,background:'#176b88',borderRadius:16}} onClick={()=>open(r,r==='learning'?'molecule':undefined)}>{label} ↗</button>)}</div><button className="mt-4" onClick={()=>visit(true)}>{visited?'✓ Көрсетілді':'Көрсетілім аяқталды'}</button></div>
 <div style={{border:'1px solid #71d9ff',borderRadius:24,padding:20,background:'#211d58'}}><h2 className="text-xl font-bold">📊 Нәтижелер зертханасы</h2><button onClick={()=>show(true)}>Нақты көрсеткіштерді ашу</button>{evidence&&<div className="mt-3"><p>66,5% → 68,18% (+1,68 п.т.)</p><p>58% → 60% (+2 п.т.)</p><p>ҰБТ мысалы: 125/140 · Химия 42/50</p><small>Бақыланған динамика себептік әсерді жеке дәлелдемейді.</small></div>}</div></div>
 <button disabled={energy!==100} onClick={()=>{finish(true);say('Жүз он тоғызыншы элемент — болашақ білімінің символы!')}} style={{marginTop:24,padding:18,borderRadius:20,background:energy===100?'#9a6400':'#444',fontWeight:800}}>119-элементті белсендіру</button>{final&&<div role="status" style={{textAlign:'center',padding:24,color:'#ffe08a'}}><div style={{fontSize:90,fontWeight:900}}>119</div><h2>Болашақ білімін бірге қалыптастырамыз ба?</h2><p>Менің формулам — CHEM AI CRUSH!</p></div>}
 </section>
}

function AppShell() {
  const { token, user } = useAuth();
  const [defense,setDefense]=useState(()=>new URLSearchParams(window.location.search).has('defense'));
  const [defenseOpen,setDefenseOpen]=useState(()=>new URLSearchParams(window.location.search).has('defense'));

  const [route, setRoute] = useState<ActiveRoute>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (/^[0-9]{6}$/.test(params.get('live')??'') || learningModule(params.get('module'))) return 'learning';
      if (params.has('quest')) return 'quest';
      if (params.get('autostart') === '1') {
        return 'constructor';
      }
    }
    return 'overview';
  });
  const [moduleId, setModuleId] = useState(() => learningModule(new URLSearchParams(window.location.search).get('module')));
  const [selectedSystemId, setSelectedSystemId] = useState<SystemId>('chem-lab-360');
  const [constructorPresetZ, setConstructorPresetZ] = useState<number>(6);
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);

  useEffect(() => {
    if (route === 'overview' && pendingScrollId) {
      const el = document.getElementById(pendingScrollId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingScrollId(null);
    }
  }, [route, pendingScrollId]);

  const handleNavigate = (nextRoute: ActiveRoute, anchorId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'learning') setModuleId(learningModule(anchorId));
    if (nextRoute === 'overview' && anchorId) {
      setPendingScrollId(anchorId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenConstructor = (presetZ = 6) => {
    setConstructorPresetZ(presetZ);
    setRoute('constructor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectSystem = (systemId: SystemId) => {
    setSelectedSystemId(systemId);
    setRoute('system-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSystem =
    PLATFORM_SYSTEMS.find((s) => s.id === selectedSystemId) ?? PLATFORM_SYSTEMS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FE] text-[#170F2B]">
      <Navbar activeRoute={route} onNavigate={handleNavigate} onOpenAuthModal={() => handleNavigate('teacher')} />

      <main className="flex-1">
        <div className="p-3 flex justify-end"><button className="rounded-xl bg-violet-800 text-white px-4 py-3 font-bold" onClick={()=>{setDefense(true);setDefenseOpen(v=>!v)}}>{defenseOpen?"Платформаға оралу":"119 · Жобаны қорғау"}</button></div>
        {defense && <div hidden={!defenseOpen}><DefenseConsole open={(r,m)=>{handleNavigate(r,m);setDefenseOpen(false)}} exit={()=>setDefenseOpen(false)}/></div>}
        <div hidden={defenseOpen}>
        {route==='learning' && <Suspense fallback={<p role="status">Жүктелуде…</p>}><Learning key={moduleId} initialModule={moduleId} onLogin={()=>handleNavigate('teacher')}/></Suspense>}
        {route === 'overview' && (
          <OverviewHub
            onOpenConstructor={handleOpenConstructor}
            onInspectSystem={handleInspectSystem}
            onNavigate={(r, module) => handleNavigate(r, module)}
          />
        )}

        {route === 'lab360' && (
          <ChemLab360Workspace
            authToken={token}
            onBackToOverview={() => handleNavigate('overview')}
            onOpenFullAtomConstructor={handleOpenConstructor}
          />
        )}

        {route === 'constructor' && (
          <AtomConstructorWorkspace
            initialPresetZ={constructorPresetZ}
            onBackToOverview={() => handleNavigate('overview')}
          />
        )}

        {route === 'periodic' && (
          <PeriodicTableWorkspace onOpenConstructor={handleOpenConstructor} />
        )}

        {route === 'calculators' && <CalculatorsWorkspace />}

        {route === 'academy' && (
          <AcademyWorkspace
            onOpenConstructor={handleOpenConstructor}
            authToken={token}
          />
        )}

        {route === 'unt' && <UntPracticeWorkspace authToken={token} />}
        {route === 'olympiad' && <OlympiadWorkspace authToken={token} />}

        {route === 'ebq' && (
          <EbqInclusiveWorkspace onOpenConstructor={handleOpenConstructor} />
        )}

        {route === 'teacher' && <>{(user && (user.role==='teacher' || user.role==='student')) && <TeacherCommandWorkspace />}<Chem81AccessPanel />{user && (user.role==='teacher' || user.role==='student') && <Chem81AssessmentPanel />}</>}

        {route === 'quest' && (
          <ChemQuestWorkspace
            authToken={token}
            onBackToOverview={() => handleNavigate('overview')}
          />
        )}

        {route === 'author' && (
          <AuthorProfilePage
            onBack={() => handleNavigate('overview')}
            onNavigate={(r) => handleNavigate(r)}
          />
        )}

        {route === 'copyright' && <CopyrightPolicyPage onBack={() => handleNavigate('overview')} />}

        {route === 'system-detail' && (
          <SystemRoadmapView
            system={activeSystem}
            onBack={() => handleNavigate('overview')}
            onSelectSystem={handleInspectSystem}
            onOpenConstructor={() => {
              if (activeSystem.launchRoute && activeSystem.launchRoute !== 'constructor') {
                handleNavigate(activeSystem.launchRoute);
              } else {
                handleOpenConstructor(6);
              }
            }}
          />
        )}
      </div></main>

      <footer className="bg-[#2E1065] text-white border-t border-[#4C1D95]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-7 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-display text-sm font-bold text-white">
                CHEM AI CRUSH 10.0 — Цифрлық химия ғаламы
              </div>
              <p className="text-xs text-[#DDD6FE]">
                Қазақстан мектептеріне арналған 7–11 сынып химия білім беру платформасы
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#EDE9FE]">
              <button
                type="button"
                onClick={() => handleNavigate('lab360')}
                className="text-[#67E8F9] font-semibold hover:text-white cursor-pointer"
              >
                Зертхана 360°
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('periodic')}
                className="hover:text-white cursor-pointer"
              >
                Кесте 118
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('academy')}
                className="hover:text-white cursor-pointer"
              >
                Академия
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('calculators')}
                className="hover:text-white cursor-pointer"
              >
                Калькуляторлар
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('ebq')}
                className="hover:text-white cursor-pointer"
              >
                Тең мүмкіндіктер
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('author')}
                className="hover:text-white cursor-pointer"
              >
                Автор туралы
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('copyright')}
                className="text-[#FDE68A] font-semibold hover:text-white cursor-pointer"
              >
                Авторлық құқық және пайдалану шарттары
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[#4C1D95] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-medium text-[#EDE9FE]">
            <p>
              © 2026 CHEM AI CRUSH 10.0 | Нұрахмет Таңшолпан Серікқызы | Барлық құқықтар қорғалған.
            </p>
            <button
              type="button"
              onClick={() => handleOpenConstructor(6)}
              className="text-[#67E8F9] font-semibold hover:text-white cursor-pointer"
            >
              3D Атом конструкторы
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AccessibilityProvider>
        <AppShell />
      </AccessibilityProvider>
    </AuthProvider>
  );
}
