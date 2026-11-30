/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useCallback, useEffect, useState } from 'react';
import {
  BookCheck,
  Download,
  GraduationCap,
  LogIn,
  LogOut,
  MessageSquarePlus,
  PlusCircle,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { ChemAssessmentGenerator } from './ChemAssessmentGenerator';

interface EnrolledStudent {
  id: string;
  fullName: string;
  email: string;
  grade?: number;
  metrics: {
    academyCompleted: number;
    academyAvgScore: number;
    untAttempts: number;
    untLatestPct: number;
    olympiadSolved: number;
    feedbackCount: number;
  };
}

interface TeacherClassroom {
  id: string;
  nameKk: string;
  grade: number;
  joinCode: string;
  students: EnrolledStudent[];
}

interface AssignmentItem {
  id: string;
  classId: string;
  titleKk: string;
  moduleType: 'academy' | 'unt' | 'olympiad' | 'lab3d';
  dueDate: string;
  instructionsKk: string;
  createdAt: string;
}

interface FeedbackItem {
  id: string;
  classId: string;
  studentId: string;
  commentKk: string;
  scoreLabel?: string;
  createdAt: string;
}

const MODULE_LABELS_KK: Record<AssignmentItem['moduleType'], string> = {
  academy: 'CHEM ACADEMY (Сабақ + Тест)',
  unt: 'CHEM UNT (ҰБТ дайындық)',
  olympiad: 'CHEM OLYMPIAD',
  lab3d: 'CHEM LAB 360° (3D Атом)',
};

export function TeacherCommandWorkspace() {
  const { user, token, setSession, logout } = useAuth();

  // Auth panel state
  const [bootstrapNeeded, setBootstrapNeeded] = useState(false);
  const [requiresSetupCode, setRequiresSetupCode] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'bootstrap'>('login');
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authGrade, setAuthGrade] = useState(8);
  const [setupCode, setSetupCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Teacher workspace state
  const [classes, setClasses] = useState<TeacherClassroom[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [actionMsgKk, setActionMsgKk] = useState<string | null>(null);
  const [teacherTab, setTeacherTab] = useState<'classes' | 'generator'>('classes');

  // Create classroom form
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState(8);

  // Enroll student form
  const [enrollEmail, setEnrollEmail] = useState('');
  const [enrollName, setEnrollName] = useState('');
  const [enrollPassword, setEnrollPassword] = useState('');

  // Create assignment form
  const [asgTitle, setAsgTitle] = useState('');
  const [asgModule, setAsgModule] = useState<AssignmentItem['moduleType']>('academy');
  const [asgDueDate, setAsgDueDate] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');

  // Individual feedback form
  const [fbStudentId, setFbStudentId] = useState('');
  const [fbComment, setFbComment] = useState('');
  const [fbScoreLabel, setFbScoreLabel] = useState('');

  // Student dashboard state
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [studentDashboard, setStudentDashboard] = useState<{
    classes: Array<{ id: string; nameKk: string; grade: number; joinCode: string }>;
    assignments: AssignmentItem[];
    feedbacks: FeedbackItem[];
    progress: {
      academy: Record<string, { bestScore: number; completed: boolean }>;
      unt: Array<{ modeKk: string; score: number; total: number; accuracyPct: number }>;
      olympiad: Record<string, boolean>;
    };
  } | null>(null);

  const fetchBootstrapStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/bootstrap-status');
      if (res.ok) {
        const data = await res.json();
        setBootstrapNeeded(Boolean(data.needsTeacherBootstrap));
        setRequiresSetupCode(Boolean(data.requiresSetupCode));
        if (data.needsTeacherBootstrap) {
          setAuthTab('bootstrap');
        }
      }
    } catch {
      // ignore offline read
    }
  }, []);

  const loadTeacherOverview = useCallback(async () => {
    if (!token || user?.role !== 'teacher') return;
    const res = await fetch('/api/teacher/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setClasses(data.classes ?? []);
      setAssignments(data.assignments ?? []);
      setFeedbacks(data.feedbacks ?? []);
      if (data.classes?.length && !selectedClassId) {
        setSelectedClassId(data.classes[0].id);
      }
    }
  }, [token, user, selectedClassId]);

  const loadStudentDashboard = useCallback(async () => {
    if (!token || user?.role !== 'student') return;
    const res = await fetch('/api/student/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStudentDashboard(data);
    }
  }, [token, user]);

  useEffect(() => {
    if (!token) {
      fetchBootstrapStatus();
    } else if (user?.role === 'teacher') {
      loadTeacherOverview();
    } else if (user?.role === 'student') {
      loadStudentDashboard();
    }
  }, [token, user, fetchBootstrapStatus, loadTeacherOverview, loadStudentDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const endpoint =
        authTab === 'bootstrap'
          ? '/api/auth/bootstrap-teacher'
          : authTab === 'register'
            ? '/api/auth/register'
            : '/api/auth/login';

      const payload =
        authTab === 'login'
          ? { email: authEmail, password: authPassword }
          : authTab === 'bootstrap'
            ? { fullName: authFullName, email: authEmail, password: authPassword, setupCode }
            : { fullName: authFullName, email: authEmail, password: authPassword, grade: authGrade };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error ?? 'Авторизация сәтсіз аяқталды.');
      } else {
        setSession(data.token, data.user);
        setAuthPassword('');
        setSetupCode('');
      }
    } catch {
      setAuthError('Сервермен байланыс орнату мүмкін болмады.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionMsgKk(null);
    const res = await fetch('/api/teacher/classes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ nameKk: newClassName, grade: newClassGrade }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsgKk(data.error ?? 'Сынып құру мүмкін болмады.');
    } else {
      setNewClassName('');
      setSelectedClassId(data.classroom.id);
      setActionMsgKk(`«${data.classroom.nameKk}» құрылды. Тіркелу коды: ${data.classroom.joinCode}`);
      loadTeacherOverview();
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedClassId) return;
    setActionMsgKk(null);
    const res = await fetch(`/api/teacher/classes/${selectedClassId}/enroll`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        email: enrollEmail,
        fullName: enrollName,
        initialPassword: enrollPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsgKk(data.error ?? 'Оқушыны тіркеу кезінде қате шықты.');
    } else {
      setEnrollEmail('');
      setEnrollName('');
      setEnrollPassword('');
      setActionMsgKk(`Оқушы ${data.student.fullName} сыныпқа сәтті қосылды.`);
      loadTeacherOverview();
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedClassId) return;
    setActionMsgKk(null);
    const res = await fetch('/api/teacher/assignments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        classId: selectedClassId,
        titleKk: asgTitle,
        moduleType: asgModule,
        dueDate: asgDueDate,
        instructionsKk: asgInstructions,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsgKk(data.error ?? 'Тапсырма құру мүмкін болмады.');
    } else {
      setAsgTitle('');
      setAsgInstructions('');
      setActionMsgKk('Жаңа тапсырма сыныпқа сәтті тағайындалды.');
      loadTeacherOverview();
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedClassId || !fbStudentId) return;
    setActionMsgKk(null);
    const res = await fetch('/api/teacher/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        classId: selectedClassId,
        studentId: fbStudentId,
        commentKk: fbComment,
        scoreLabel: fbScoreLabel,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsgKk(data.error ?? 'Кері байланыс сақталмады.');
    } else {
      setFbComment('');
      setFbScoreLabel('');
      setActionMsgKk('Оқушыға жеке кері байланыс жіберілді.');
      loadTeacherOverview();
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    const res = await fetch('/api/teacher/export.csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setActionMsgKk('CSV есепті жүктеу сәтсіз болды.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chem-ai-crush-gradebook.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleStudentJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionMsgKk(null);
    const res = await fetch('/api/student/join-class', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ joinCode: joinCodeInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsgKk(data.error ?? 'Сыныпқа қосылу сәтсіз болды.');
    } else {
      setJoinCodeInput('');
      setActionMsgKk(`«${data.classroomName}» сыныбына сәтті тіркелдіңіз.`);
      loadStudentDashboard();
    }
  };

  // --- UNAUTHENTICATED AUTH PORTAL ---
  if (!token || !user) {
    return (
      <div className="max-w-[1020px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#4C1D95]">
              <Shield className="w-4 h-4 text-[#0891B2]" />
              <span>TEACHER COMMAND · ҚАУІПСІЗ КАБИНЕТ</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
              Мұғалім және оқушы аккаунт жүйесі
            </h1>
            <p className="text-sm text-[#4C3D70] leading-relaxed">
              Сыныптар құру, оқушыларды тіркеу, 7–11 сынып тапсырмаларын тағайындау, жеке кері
              байланыс беру және үлгерім есептерін CSV түрінде экспорттау үшін жүйеге кіріңіз.
            </p>
            <div className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs text-[#5B4D7A] space-y-1.5">
              <div>· Құпиясөздер серверде тұздалған криптографиялық хэш түрінде сақталады.</div>
              <div>· Сессия токені браузер қоймасында сақталмайды, тек жадта өңделеді.</div>
              <div>· Мұғалім мен оқушы құқықтары серверлік деңгейде (RBAC) шектелген.</div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap gap-1.5 bg-[#F4F1FC] p-1 rounded-xl">
              {bootstrapNeeded && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('bootstrap');
                    setAuthError(null);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    authTab === 'bootstrap'
                      ? 'bg-[#4C1D95] text-white'
                      : 'text-[#4C3D70] hover:text-[#170F2B]'
                  }`}
                >
                  Алғашқы мұғалімді орнату
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#2E1065] shadow-xs'
                    : 'text-[#4C3D70] hover:text-[#170F2B]'
                }`}
              >
                Жүйеге кіру
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-[#2E1065] shadow-xs'
                    : 'text-[#4C3D70] hover:text-[#170F2B]'
                }`}
              >
                Оқушы ретінде тіркелу
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authTab !== 'login' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#4C3D70]">Толық аты-жөні</span>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    placeholder="Мысалы: Айжан Сәтбаева"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                  />
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#4C3D70]">Email мекенжайы</span>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@mektep.kz"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#4C3D70]">
                  Құпиясөз {authTab !== 'login' ? '(кемінде 8 таңба)' : ''}
                </span>
                <input
                  type="password"
                  required
                  minLength={authTab === 'login' ? 1 : 8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                />
              </label>

              {authTab === 'register' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#4C3D70]">Сыныбыңыз</span>
                  <select
                    value={authGrade}
                    onChange={(e) => setAuthGrade(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                  >
                    {[7, 8, 9, 10, 11].map((g) => (
                      <option key={g} value={g}>
                        {g}-сынып
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {authTab === 'bootstrap' && requiresSetupCode && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#4C3D70]">
                    Мұғалімді іске қосу коды (TEACHER_SETUP_CODE)
                  </span>
                  <input
                    type="password"
                    required
                    value={setupCode}
                    onChange={(e) => setSetupCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                  />
                </label>
              )}

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-[#3B1578] disabled:opacity-50 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {authBusy
                    ? 'Өңделуде...'
                    : authTab === 'bootstrap'
                      ? 'Мұғалім аккаунтын тіркеу және кіру'
                      : authTab === 'register'
                        ? 'Оқушы аккаунтын құру'
                        : 'Жүйеге кіру'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- STUDENT PORTAL ---
  if (user.role === 'student') {
    const academyEntries = Object.values(studentDashboard?.progress.academy ?? {});
    const solvedOlymp = Object.values(studentDashboard?.progress.olympiad ?? {}).filter(
      Boolean,
    ).length;

    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[#0891B2] font-semibold">
              ОҚУШЫ КАБИНЕТІ · {user.grade ?? 8}-СЫНЫП
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#170F2B]">
              {user.fullName}
            </h1>
            <p className="text-xs text-[#5B4D7A]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Шығу</span>
          </button>
        </div>

        {actionMsgKk && (
          <div className="p-3.5 rounded-xl bg-[#ECFEFF] border border-[#67E8F9] text-sm text-[#155E75]">
            {actionMsgKk}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E5DDF7] rounded-xl p-4">
            <div className="text-xs text-[#6B5B8D]">CHEM ACADEMY сабақтары</div>
            <div className="font-mono text-2xl font-extrabold text-[#2E1065] mt-1">
              {academyEntries.filter((a) => a.completed).length} аяқталды
            </div>
          </div>
          <div className="bg-white border border-[#E5DDF7] rounded-xl p-4">
            <div className="text-xs text-[#6B5B8D]">ҰБТ талпыныстары</div>
            <div className="font-mono text-2xl font-extrabold text-[#0891B2] mt-1">
              {studentDashboard?.progress.unt.length ?? 0} тест
            </div>
          </div>
          <div className="bg-white border border-[#E5DDF7] rounded-xl p-4">
            <div className="text-xs text-[#6B5B8D]">Олимпиада есептері</div>
            <div className="font-mono text-2xl font-extrabold text-[#4C1D95] mt-1">
              {solvedOlymp} шешілді
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#170F2B]">
              Сыныпқа код арқылы қосылу
            </h2>
            <form onSubmit={handleStudentJoinClass} className="flex gap-2">
              <input
                type="text"
                required
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                placeholder="Мысалы: CHM8-A1B2"
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
              >
                Қосылу
              </button>
            </form>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-mono font-semibold text-[#5B4D7A]">МЕНІҢ СЫНЫПТАРЫМ</div>
              {studentDashboard?.classes.length ? (
                studentDashboard.classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] flex items-center justify-between text-sm"
                  >
                    <span className="font-bold text-[#170F2B]">{cls.nameKk}</span>
                    <span className="font-mono text-xs text-[#0891B2]">{cls.joinCode}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6B5B8D]">Әзірге ешбір сыныпқа қосылмағансыз.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#170F2B]">
                Мұғалім берген тапсырмалар
              </h2>
              {studentDashboard?.assignments.length ? (
                studentDashboard.assignments.map((asg) => (
                  <div
                    key={asg.id}
                    className="p-3.5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#0891B2]">
                      <span>{MODULE_LABELS_KK[asg.moduleType]}</span>
                      <span>Мерзімі: {asg.dueDate}</span>
                    </div>
                    <div className="text-sm font-bold text-[#170F2B]">{asg.titleKk}</div>
                    <p className="text-xs text-[#4C3D70]">{asg.instructionsKk}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6B5B8D]">Сыныбыңызға тағайындалған тапсырма жоқ.</p>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-[#F1ECF9]">
              <h2 className="font-display text-lg font-bold text-[#170F2B]">
                Мұғалімнің жеке кері байланысы
              </h2>
              {studentDashboard?.feedbacks.length ? (
                studentDashboard.feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-3.5 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-1"
                  >
                    {fb.scoreLabel && (
                      <div className="text-xs font-mono font-bold text-[#4C1D95]">
                        Бағалау: {fb.scoreLabel}
                      </div>
                    )}
                    <p className="text-sm text-[#170F2B]">{fb.commentKk}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6B5B8D]">Әзірге жеке кері байланыс түскен жоқ.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- TEACHER COMMAND WORKSPACE ---
  const activeClass = classes.find((c) => c.id === selectedClassId) ?? classes[0];
  const activeClassAssignments = assignments.filter((a) => a.classId === activeClass?.id);
  const activeClassFeedbacks = feedbacks.filter((f) => f.classId === activeClass?.id);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#4C1D95]">
            <GraduationCap className="w-4 h-4 text-[#0891B2]" />
            <span>TEACHER COMMAND · МҰҒАЛІМ БАСҚАРУ ПАНЕЛІ</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Қош келдіңіз, {user.fullName}
          </h1>
          <p className="text-xs text-[#5B4D7A]">
            {user.email} · Барлық сынып: {classes.length} · Тапсырмалар: {assignments.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-semibold hover:bg-[#0E7490] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Үлгерім есебін жүктеу (CSV)</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Шығу</span>
          </button>
        </div>
      </div>

      {actionMsgKk && (
        <div className="p-3.5 rounded-xl bg-[#ECFEFF] border border-[#67E8F9] text-sm text-[#155E75]">
          {actionMsgKk}
        </div>
      )}

      {/* Teacher Module Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DDF7] pb-3">
        <button
          type="button"
          onClick={() => setTeacherTab('classes')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
            teacherTab === 'classes'
              ? 'bg-[#4C1D95] text-white shadow-sm'
              : 'bg-white border border-[#E5DDF7] text-[#4C3D70] hover:bg-[#FAF9FE]'
          }`}
        >
          📚 Сыныптар және оқушылар журналы
        </button>
        <button
          type="button"
          onClick={() => setTeacherTab('generator')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
            teacherTab === 'generator'
              ? 'bg-[#4C1D95] text-white shadow-sm'
              : 'bg-white border border-[#E5DDF7] text-[#4C3D70] hover:bg-[#FAF9FE]'
          }`}
        >
          ✨ CHEM ASSESSMENT (ҚМЖ, БЖБ, ТЖБ генераторы)
        </button>
      </div>

      {teacherTab === 'generator' ? (
        <ChemAssessmentGenerator token={token} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
              <PlusCircle className="w-4 h-4 text-[#4C1D95]" />
              <h2>Жаңа сынып құру</h2>
            </div>
            <form onSubmit={handleCreateClass} className="space-y-2.5">
              <input
                type="text"
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Сынып атауы (мысалы: 8А сыныбы)"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm"
                >
                  {[7, 8, 9, 10, 11].map((g) => (
                    <option key={g} value={g}>
                      {g}-сынып
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
                >
                  Сынып құру
                </button>
              </div>
            </form>
          </div>

          <div className="border-t border-[#F1ECF9] pt-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#5B4D7A]">
              <Users className="w-3.5 h-3.5" />
              <span>МЕНІҢ СЫНЫПТАРЫМ ({classes.length})</span>
            </div>
            {classes.length === 0 ? (
              <p className="text-xs text-[#6B5B8D]">
                Алдымен жоғарыдағы пішін арқылы сынып құрыңыз.
              </p>
            ) : (
              <div className="space-y-2">
                {classes.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setSelectedClassId(cls.id)}
                    className={`w-full text-left p-3 rounded-xl border cursor-pointer flex items-center justify-between ${
                      activeClass?.id === cls.id
                        ? 'bg-[#F4F1FC] border-[#4C1D95]'
                        : 'bg-[#FAF9FE] border-[#E5DDF7]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-[#170F2B]">{cls.nameKk}</div>
                      <div className="text-xs font-mono text-[#0891B2]">
                        Код: {cls.joinCode} · {cls.students.length} оқушы
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right: Active Class Management (Roster, Gradebook, Assignments, Feedback) */}
        <div className="lg:col-span-8 space-y-6">
          {activeClass ? (
            <>
              {/* Enroll Student + Gradebook */}
              <section className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1ECF9] pb-3">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[#170F2B]">
                      {activeClass.nameKk} — Оқушылар журналы
                    </h2>
                    <div className="text-xs font-mono text-[#0891B2]">
                      Оқушылар қосылу коды: <strong>{activeClass.joinCode}</strong>
                    </div>
                  </div>
                </div>

                {/* Add / Enroll Student Form */}
                <form
                  onSubmit={handleEnrollStudent}
                  className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-3"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4C1D95]">
                    <UserPlus className="w-4 h-4" />
                    <span>Оқушыны сыныпқа тіркеу (бар аккаунтты қосу немесе жаңасын ашу)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="email"
                      required
                      value={enrollEmail}
                      onChange={(e) => setEnrollEmail(e.target.value)}
                      placeholder="Оқушы email"
                      className="px-3 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={enrollName}
                      onChange={(e) => setEnrollName(e.target.value)}
                      placeholder="Аты-жөні (жаңа болса)"
                      className="px-3 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs"
                    />
                    <input
                      type="password"
                      value={enrollPassword}
                      onChange={(e) => setEnrollPassword(e.target.value)}
                      placeholder="Бастапқы құпиясөз (≥8)"
                      className="px-3 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                  >
                    Сыныпқа тіркеу
                  </button>
                </form>

                {/* Student Progress Table */}
                {activeClass.students.length === 0 ? (
                  <p className="text-sm text-[#6B5B8D]">
                    Бұл сыныпта әзірге тіркелген оқушылар жоқ.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-[#E5DDF7] rounded-xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#F4F1FC] font-mono text-[#4C1D95]">
                        <tr>
                          <th className="px-3.5 py-2.5">Оқушы</th>
                          <th className="px-3.5 py-2.5">Сабақтар</th>
                          <th className="px-3.5 py-2.5">Орташа балл</th>
                          <th className="px-3.5 py-2.5">ҰБТ (%)</th>
                          <th className="px-3.5 py-2.5">Олимпиада</th>
                          <th className="px-3.5 py-2.5 text-right">Кері байланыс</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1ECF9]">
                        {activeClass.students.map((st) => (
                          <tr key={st.id} className="bg-white">
                            <td className="px-3.5 py-2.5">
                              <div className="font-bold text-[#170F2B]">{st.fullName}</div>
                              <div className="text-[11px] text-[#6B5B8D]">{st.email}</div>
                            </td>
                            <td className="px-3.5 py-2.5 font-mono">
                              {st.metrics.academyCompleted}
                            </td>
                            <td className="px-3.5 py-2.5 font-mono">
                              {st.metrics.academyAvgScore}/10
                            </td>
                            <td className="px-3.5 py-2.5 font-mono">
                              {st.metrics.untLatestPct}% ({st.metrics.untAttempts})
                            </td>
                            <td className="px-3.5 py-2.5 font-mono">
                              {st.metrics.olympiadSolved}
                            </td>
                            <td className="px-3.5 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => setFbStudentId(st.id)}
                                className="px-2.5 py-1 rounded-lg bg-[#F4F1FC] text-[#4C1D95] font-semibold hover:bg-[#EDE9FE] cursor-pointer"
                              >
                                Пікір жазу ({st.metrics.feedbackCount})
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Assignments + Individual Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
                    <BookCheck className="w-4 h-4 text-[#0891B2]" />
                    <h3>Тапсырма құру және тағайындау</h3>
                  </div>
                  <form onSubmit={handleCreateAssignment} className="space-y-2.5">
                    <input
                      type="text"
                      required
                      value={asgTitle}
                      onChange={(e) => setAsgTitle(e.target.value)}
                      placeholder="Тапсырма тақырыбы"
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={asgModule}
                        onChange={(e) =>
                          setAsgModule(e.target.value as AssignmentItem['moduleType'])
                        }
                        className="px-2.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                      >
                        {Object.entries(MODULE_LABELS_KK).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={asgDueDate}
                        onChange={(e) => setAsgDueDate(e.target.value)}
                        className="px-2.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={asgInstructions}
                      onChange={(e) => setAsgInstructions(e.target.value)}
                      placeholder="Орындау нұсқаулығы"
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                    >
                      Сыныпқа жіберу
                    </button>
                  </form>

                  <div className="space-y-2 pt-2 border-t border-[#F1ECF9]">
                    {activeClassAssignments.map((a) => (
                      <div key={a.id} className="p-2.5 rounded-xl bg-[#FAF9FE] text-xs">
                        <div className="font-bold text-[#170F2B]">{a.titleKk}</div>
                        <div className="text-[11px] font-mono text-[#0891B2]">
                          {MODULE_LABELS_KK[a.moduleType]} · {a.dueDate}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
                    <MessageSquarePlus className="w-4 h-4 text-[#4C1D95]" />
                    <h3>Оқушыға жеке кері байланыс</h3>
                  </div>
                  <form onSubmit={handleSendFeedback} className="space-y-2.5">
                    <select
                      required
                      value={fbStudentId}
                      onChange={(e) => setFbStudentId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                    >
                      <option value="">Оқушыны таңдаңыз...</option>
                      {activeClass.students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={fbScoreLabel}
                      onChange={(e) => setFbScoreLabel(e.target.value)}
                      placeholder="Балл белгісі (мысалы: БЖБ 9/10)"
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                    />
                    <textarea
                      required
                      rows={2}
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value)}
                      placeholder="Жеке ұсыныс немесе талдау пікірі..."
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
                    />
                    <button
                      type="submit"
                      disabled={activeClass.students.length === 0}
                      className="w-full py-2 rounded-xl bg-[#0891B2] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Кері байланысты сақтау
                    </button>
                  </form>

                  <div className="space-y-2 pt-2 border-t border-[#F1ECF9] max-h-40 overflow-y-auto">
                    {activeClassFeedbacks.map((fb) => {
                      const st = activeClass.students.find((s) => s.id === fb.studentId);
                      return (
                        <div key={fb.id} className="p-2.5 rounded-xl bg-[#FAF9FE] text-xs">
                          <div className="font-bold text-[#2E1065]">
                            {st?.fullName ?? 'Оқушы'}{' '}
                            {fb.scoreLabel ? `· ${fb.scoreLabel}` : ''}
                          </div>
                          <div className="text-[#4C3D70]">{fb.commentKk}</div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </>
          ) : (
            <div className="bg-white border border-[#E5DDF7] rounded-2xl p-8 text-center text-sm text-[#5B4D7A]">
              Сынып журналын, тапсырмаларды және оқушыларды басқаруды бастау үшін сол жақтан жаңа
              сынып құрыңыз.
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
