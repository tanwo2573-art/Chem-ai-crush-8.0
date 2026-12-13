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

function AppShell() {
  const { token, user } = useAuth();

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
      </main>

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
