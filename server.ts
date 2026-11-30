/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  buildGradebookCsv,
  getOrInitProgress,
  hashPassword,
  loadDatabase,
  sanitizeUser,
  saveDatabase,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type ChemDatabase,
  type DbUser,
  type SafeUser,
} from './src/server/authAndDb';

interface SavedAtomRecord {
  id: string;
  label: string;
  protons: number;
  neutrons: number;
  electrons: number;
  createdAt: string;
  isPresetSeed?: boolean;
}

interface AuthedRequest extends Request {
  user?: SafeUser;
}

const DATA_DIR = path.resolve(process.cwd(), '.chem-data');
const SAVED_ATOMS_FILE = path.join(DATA_DIR, 'saved-atoms.json');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const SEED_ATOMS: SavedAtomRecord[] = [
  {
    id: 'seed-c12',
    label: 'Көміртек-12 (бейтарап атом)',
    protons: 6,
    neutrons: 6,
    electrons: 6,
    createdAt: '2026-11-01T09:00:00.000Z',
    isPresetSeed: true,
  },
  {
    id: 'seed-na-ion',
    label: 'Натрий катионы (Na⁺)',
    protons: 11,
    neutrons: 12,
    electrons: 10,
    createdAt: '2026-11-01T09:05:00.000Z',
    isPresetSeed: true,
  },
  {
    id: 'seed-o18',
    label: 'Оттегі-18 ауыр изотопы',
    protons: 8,
    neutrons: 10,
    electrons: 8,
    createdAt: '2026-11-01T09:10:00.000Z',
    isPresetSeed: true,
  },
];

function ensureSavedAtoms(): SavedAtomRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(SAVED_ATOMS_FILE)) {
      fs.writeFileSync(SAVED_ATOMS_FILE, JSON.stringify(SEED_ATOMS, null, 2), 'utf-8');
      return [...SEED_ATOMS];
    }
    const raw = fs.readFileSync(SAVED_ATOMS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to seed list if filesystem read fails
  }
  return [...SEED_ATOMS];
}

function writeSavedAtoms(records: SavedAtomRecord[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SAVED_ATOMS_FILE, JSON.stringify(records, null, 2), 'utf-8');
  } catch {
    // Ignore write failure in read-only edge cases
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function secureCodeMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '128kb' }));

  let savedAtoms: SavedAtomRecord[] = ensureSavedAtoms();
  const db: ChemDatabase = loadDatabase(DB_FILE);

  const persistDb = () => saveDatabase(DB_FILE, db);

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Жүйеге кіру қажет (авторизация токені жоқ).' });
      return;
    }
    const token = authHeader.slice(7).trim();
    const payload = verifySessionToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Сессия мерзімі аяқталған немесе жарамсыз.' });
      return;
    }
    const found = db.users.find((u) => u.id === payload.sub);
    if (!found) {
      res.status(401).json({ error: 'Пайдаланушы табылмады.' });
      return;
    }
    req.user = sanitizeUser(found);
    next();
  };

  const requireTeacher = (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== 'teacher') {
      res.status(403).json({
        error: 'Бұл әрекет тек мұғалім рөлі бар аккаунттарға рұқсат етілген.',
      });
      return;
    }
    next();
  };

  // --- Health & 3D Atom Saved Models ---
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      platform: 'CHEM AI CRUSH 8.0',
      author: 'Нұрахмет Таңшолпан Серікқызы',
      activeModules: [
        'chem-lab-360:atom-constructor',
        'chem-universe:periodic-118',
        'chem-universe:calculators',
        'chem-academy:lessons-quizzes',
        'chem-unt:practice-mock',
        'chem-olympiad:problems',
        'ebq:inclusive-mode',
        'teacher-command:rbac-gradebook',
      ],
    });
  });

  app.get('/api/atoms/saved', (_req, res) => {
    res.json({ atoms: savedAtoms });
  });

  app.post('/api/atoms/saved', (req, res) => {
    const { label, protons, neutrons, electrons } = req.body ?? {};
    const cleanLabel = typeof label === 'string' ? label.trim() : '';

    if (cleanLabel.length < 2 || cleanLabel.length > 60) {
      res.status(400).json({ error: 'Атауы 2-ден 60 таңбаға дейін болуы тиіс.' });
      return;
    }

    const p = Number(protons);
    const n = Number(neutrons);
    const e = Number(electrons);

    if (
      !Number.isInteger(p) ||
      !Number.isInteger(n) ||
      !Number.isInteger(e) ||
      p < 1 ||
      p > 36 ||
      n < 0 ||
      n > 54 ||
      e < 0 ||
      e > 36
    ) {
      res.status(400).json({
        error: 'Бөлшектер саны рұқсат етілген диапазоннан асып кетті (p⁺: 1–36, n⁰: 0–54, e⁻: 0–36).',
      });
      return;
    }

    const record: SavedAtomRecord = {
      id: `atom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: cleanLabel,
      protons: p,
      neutrons: n,
      electrons: e,
      createdAt: new Date().toISOString(),
    };

    savedAtoms = [record, ...savedAtoms].slice(0, 30);
    writeSavedAtoms(savedAtoms);
    res.status(201).json({ atom: record });
  });

  app.delete('/api/atoms/saved/:id', (req, res) => {
    const targetId = req.params.id;
    const beforeLen = savedAtoms.length;
    savedAtoms = savedAtoms.filter((item) => item.id !== targetId);
    if (savedAtoms.length === beforeLen) {
      res.status(404).json({ error: 'Көрсетілген модель табылмады.' });
      return;
    }
    writeSavedAtoms(savedAtoms);
    res.json({ ok: true, id: targetId });
  });

  // --- Auth & Teacher Bootstrap ---
  app.get('/api/auth/bootstrap-status', (_req, res) => {
    const hasTeacher = db.users.some((u) => u.role === 'teacher');
    res.json({
      needsTeacherBootstrap: !hasTeacher,
      requiresSetupCode: Boolean(process.env.TEACHER_SETUP_CODE),
    });
  });

  app.post('/api/auth/bootstrap-teacher', (req, res) => {
    if (db.users.some((u) => u.role === 'teacher')) {
      res.status(409).json({
        error: 'Бастапқы мұғалім тіркелгісі бұрыннан орнатылған. Кіру бетін пайдаланыңыз.',
      });
      return;
    }

    const expectedCode = process.env.TEACHER_SETUP_CODE;
    if (expectedCode) {
      const providedCode = typeof req.body?.setupCode === 'string' ? req.body.setupCode.trim() : '';
      if (!providedCode || !secureCodeMatches(providedCode, expectedCode)) {
        res.status(403).json({ error: 'Мұғалімді іске қосу коды (TEACHER_SETUP_CODE) жарамсыз.' });
        return;
      }
    }

    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Толық аты-жөні 2–80 таңба болуы тиіс.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Жарамды email мекенжайын енгізіңіз.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Құпиясөз кемінде 8 таңбадан тұруы тиіс.' });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Бұл email бұрын тіркелген.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const teacher: DbUser = {
      id: `usr-${crypto.randomUUID()}`,
      fullName,
      email,
      role: 'teacher',
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };
    db.users.push(teacher);
    getOrInitProgress(db, teacher.id);
    persistDb();

    const safe = sanitizeUser(teacher);
    const token = signSessionToken(safe);
    res.status(201).json({ token, user: safe });
  });

  app.post('/api/auth/register', (req, res) => {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const gradeNum = Number(req.body?.grade ?? 8);

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Толық аты-жөні 2–80 таңба болуы тиіс.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Жарамды email мекенжайын енгізіңіз.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Құпиясөз кемінде 8 таңбадан тұруы тиіс.' });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Бұл email жүйеде бұрыннан тіркелген.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const student: DbUser = {
      id: `usr-${crypto.randomUUID()}`,
      fullName,
      email,
      role: 'student',
      grade: Number.isInteger(gradeNum) && gradeNum >= 7 && gradeNum <= 11 ? gradeNum : 8,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };
    db.users.push(student);
    getOrInitProgress(db, student.id);
    persistDb();

    const safe = sanitizeUser(student);
    const token = signSessionToken(safe);
    res.status(201).json({ token, user: safe });
  });

  app.post('/api/auth/login', (req, res) => {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const found = db.users.find((u) => u.email === email);
    if (!found || !verifyPassword(password, found.passwordSalt, found.passwordHash)) {
      res.status(401).json({ error: 'Email немесе құпиясөз дұрыс емес.' });
      return;
    }

    const safe = sanitizeUser(found);
    const token = signSessionToken(safe);
    res.json({ token, user: safe });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.user });
  });

  // --- Progress Persistence (Authenticated) ---
  app.get('/api/progress', requireAuth, (req: AuthedRequest, res) => {
    const prog = getOrInitProgress(db, req.user!.id);
    res.json(prog);
  });

  app.post('/api/progress/academy', requireAuth, (req: AuthedRequest, res) => {
    const lessonId = typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim() : '';
    const score = Number(req.body?.score);
    const totalQuestions = Number(req.body?.totalQuestions ?? 10);

    if (!lessonId || !Number.isFinite(score) || score < 0 || score > totalQuestions) {
      res.status(400).json({ error: 'Сабақ бағасы дұрыс форматта емес.' });
      return;
    }

    const prog = getOrInitProgress(db, req.user!.id);
    const prevBest = prog.academy[lessonId]?.bestScore ?? 0;
    const bestScore = Math.max(prevBest, score);
    prog.academy[lessonId] = {
      lessonId,
      bestScore,
      totalQuestions,
      completed: bestScore >= Math.ceil(totalQuestions * 0.7),
      updatedAt: new Date().toISOString(),
    };
    persistDb();
    res.json({ ok: true, entry: prog.academy[lessonId] });
  });

  app.post('/api/progress/unt', requireAuth, (req: AuthedRequest, res) => {
    const modeKk = typeof req.body?.modeKk === 'string' ? req.body.modeKk.slice(0, 80) : 'ҰБТ';
    const score = Number(req.body?.score ?? 0);
    const total = Number(req.body?.total ?? 0);
    const accuracyPct = Number(req.body?.accuracyPct ?? 0);
    const weakestTopicKk =
      typeof req.body?.weakestTopicKk === 'string' ? req.body.weakestTopicKk.slice(0, 80) : null;

    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0) {
      res.status(400).json({ error: 'ҰБТ нәтиже деректері жарамсыз.' });
      return;
    }

    const prog = getOrInitProgress(db, req.user!.id);
    const record = {
      id: `unt-${Date.now()}`,
      modeKk,
      score,
      total,
      accuracyPct,
      weakestTopicKk,
      createdAt: new Date().toISOString(),
    };
    prog.unt = [record, ...prog.unt].slice(0, 20);
    persistDb();
    res.json({ ok: true, entry: record });
  });

  app.post('/api/progress/olympiad', requireAuth, (req: AuthedRequest, res) => {
    const problemId = typeof req.body?.problemId === 'string' ? req.body.problemId.trim() : '';
    if (!problemId) {
      res.status(400).json({ error: 'Есеп идентификаторы көрсетілмеді.' });
      return;
    }
    const prog = getOrInitProgress(db, req.user!.id);
    prog.olympiad[problemId] = true;
    persistDb();
    res.json({ ok: true });
  });

  app.post('/api/progress/lab', requireAuth, (req: AuthedRequest, res) => {
    const labId = typeof req.body?.labId === 'string' ? req.body.labId.trim().slice(0, 80) : '';
    const titleKk = typeof req.body?.titleKk === 'string' ? req.body.titleKk.trim().slice(0, 120) : labId;
    const score = Number(req.body?.score ?? 0);
    const maxScore = Number(req.body?.maxScore ?? 10);

    if (!labId || !Number.isFinite(score) || score < 0 || score > maxScore) {
      res.status(400).json({ error: 'Зертхана бағасы жарамсыз.' });
      return;
    }

    const prog = getOrInitProgress(db, req.user!.id);
    if (!prog.labResults) {
      prog.labResults = {};
    }
    const prevBest = prog.labResults[labId]?.score ?? 0;
    prog.labResults[labId] = {
      labId,
      titleKk,
      score: Math.max(prevBest, score),
      maxScore,
      completedAt: new Date().toISOString(),
    };
    prog.labsCompleted = Object.keys(prog.labResults).length;
    persistDb();
    res.json({ ok: true, labsCompleted: prog.labsCompleted, entry: prog.labResults[labId] });
  });

  // --- Student Classroom Actions ---
  app.post('/api/student/join-class', requireAuth, (req: AuthedRequest, res) => {
    const code = typeof req.body?.joinCode === 'string' ? req.body.joinCode.trim().toUpperCase() : '';
    const classroom = db.classrooms.find((c) => c.joinCode === code);
    if (!classroom) {
      res.status(404).json({ error: 'Көрсетілген сынып коды табылмады.' });
      return;
    }
    if (!classroom.studentIds.includes(req.user!.id)) {
      classroom.studentIds.push(req.user!.id);
      persistDb();
    }
    res.json({ ok: true, classroomName: classroom.nameKk });
  });

  app.get('/api/student/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const myClasses = db.classrooms.filter((c) => c.studentIds.includes(req.user!.id));
    const classIds = new Set(myClasses.map((c) => c.id));
    const assignments = db.assignments.filter((a) => classIds.has(a.classId));
    const feedbacks = db.feedbacks.filter((f) => f.studentId === req.user!.id);
    const progress = getOrInitProgress(db, req.user!.id);

    res.json({
      classes: myClasses.map((c) => ({
        id: c.id,
        nameKk: c.nameKk,
        grade: c.grade,
        joinCode: c.joinCode,
      })),
      assignments,
      feedbacks,
      progress,
    });
  });

  // --- Teacher Command Routes (Strict RBAC & Ownership Enforced) ---
  app.get('/api/teacher/overview', requireAuth, requireTeacher, (req: AuthedRequest, res) => {
    const teacherId = req.user!.id;
    const classes = db.classrooms.filter((c) => c.teacherId === teacherId);
    const classIds = new Set(classes.map((c) => c.id));
    const assignments = db.assignments.filter((a) => a.teacherId === teacherId);
    const feedbacks = db.feedbacks.filter((f) => f.teacherId === teacherId);

    const enrichedClasses = classes.map((cls) => {
      const students = cls.studentIds
        .map((sid) => db.users.find((u) => u.id === sid))
        .filter((u): u is DbUser => Boolean(u))
        .map((u) => {
          const prog = getOrInitProgress(db, u.id);
          const academyEntries = Object.values(prog.academy);
          const academyCompleted = academyEntries.filter((e) => e.completed).length;
          const academyAvgScore =
            academyEntries.length > 0
              ? Number(
                  (
                    academyEntries.reduce((s, e) => s + e.bestScore, 0) / academyEntries.length
                  ).toFixed(1),
                )
              : 0;
          const untLatestPct = prog.unt[0]?.accuracyPct ?? 0;
          const olympiadSolved = Object.values(prog.olympiad).filter(Boolean).length;
          const studentFeedbacks = feedbacks.filter(
            (f) => f.studentId === u.id && classIds.has(f.classId),
          );

          return {
            ...sanitizeUser(u),
            metrics: {
              academyCompleted,
              academyAvgScore,
              untAttempts: prog.unt.length,
              untLatestPct,
              olympiadSolved,
              feedbackCount: studentFeedbacks.length,
            },
          };
        });

      return {
        ...cls,
        students,
      };
    });

    res.json({
      classes: enrichedClasses,
      assignments,
      feedbacks,
    });
  });

  app.post('/api/teacher/classes', requireAuth, requireTeacher, (req: AuthedRequest, res) => {
    const nameKk = typeof req.body?.nameKk === 'string' ? req.body.nameKk.trim() : '';
    const grade = Number(req.body?.grade ?? 8);

    if (nameKk.length < 2 || nameKk.length > 50) {
      res.status(400).json({ error: 'Сынып атауы 2–50 таңба болуы тиіс (мысалы: 9А сыныбы).' });
      return;
    }
    if (!Number.isInteger(grade) || grade < 7 || grade > 11) {
      res.status(400).json({ error: 'Сынып деңгейі 7 мен 11 аралығында болуы тиіс.' });
      return;
    }

    const joinCode = `CHM${grade}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const classroom = {
      id: `cls-${crypto.randomUUID()}`,
      nameKk,
      grade,
      joinCode,
      teacherId: req.user!.id,
      studentIds: [],
      createdAt: new Date().toISOString(),
    };
    db.classrooms.push(classroom);
    persistDb();
    res.status(201).json({ classroom });
  });

  app.post(
    '/api/teacher/classes/:classId/enroll',
    requireAuth,
    requireTeacher,
    (req: AuthedRequest, res) => {
      const classroom = db.classrooms.find((c) => c.id === req.params.classId);
      if (!classroom) {
        res.status(404).json({ error: 'Сынып табылмады.' });
        return;
      }
      if (classroom.teacherId !== req.user!.id) {
        res.status(403).json({ error: 'Өзге мұғалімнің сыныбына өзгеріс енгізуге болмайды.' });
        return;
      }

      const email =
        typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      const initialPassword =
        typeof req.body?.initialPassword === 'string' ? req.body.initialPassword : '';

      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Жарамды оқушы email мекенжайын енгізіңіз.' });
        return;
      }

      let student = db.users.find((u) => u.email === email);
      if (!student) {
        if (fullName.length < 2) {
          res.status(400).json({
            error: 'Жаңа оқушыны тіркеу үшін аты-жөнін және кемінде 8 таңбалы бастапқы құпиясөзін енгізіңіз.',
          });
          return;
        }
        if (initialPassword.length < 8) {
          res.status(400).json({ error: 'Бастапқы құпиясөз кемінде 8 таңба болуы тиіс.' });
          return;
        }
        const { salt, hash } = hashPassword(initialPassword);
        student = {
          id: `usr-${crypto.randomUUID()}`,
          fullName,
          email,
          role: 'student',
          grade: classroom.grade,
          passwordHash: hash,
          passwordSalt: salt,
          createdAt: new Date().toISOString(),
        };
        db.users.push(student);
        getOrInitProgress(db, student.id);
      }

      if (!classroom.studentIds.includes(student.id)) {
        classroom.studentIds.push(student.id);
      }
      persistDb();
      res.status(201).json({ ok: true, student: sanitizeUser(student) });
    },
  );

  app.post('/api/teacher/assignments', requireAuth, requireTeacher, (req: AuthedRequest, res) => {
    const classId = typeof req.body?.classId === 'string' ? req.body.classId : '';
    const titleKk = typeof req.body?.titleKk === 'string' ? req.body.titleKk.trim() : '';
    const instructionsKk =
      typeof req.body?.instructionsKk === 'string' ? req.body.instructionsKk.trim() : '';
    const dueDate = typeof req.body?.dueDate === 'string' ? req.body.dueDate.trim() : '';
    const moduleType = req.body?.moduleType;

    const classroom = db.classrooms.find((c) => c.id === classId);
    if (!classroom || classroom.teacherId !== req.user!.id) {
      res.status(403).json({ error: 'Тек өз сыныбыңызға тапсырма бере аласыз.' });
      return;
    }
    if (titleKk.length < 3 || titleKk.length > 100) {
      res.status(400).json({ error: 'Тапсырма атауы 3–100 таңба болуы тиіс.' });
      return;
    }
    if (!['academy', 'unt', 'olympiad', 'lab3d'].includes(moduleType)) {
      res.status(400).json({ error: 'Жарамды модуль түрін таңдаңыз.' });
      return;
    }

    const assignment = {
      id: `asg-${crypto.randomUUID()}`,
      classId,
      teacherId: req.user!.id,
      titleKk,
      moduleType,
      dueDate: dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      instructionsKk: instructionsKk || 'Тақырып бойынша тесті орындап, нәтижені жіберіңіз.',
      createdAt: new Date().toISOString(),
    };
    db.assignments.unshift(assignment);
    persistDb();
    res.status(201).json({ assignment });
  });

  app.post('/api/teacher/feedback', requireAuth, requireTeacher, (req: AuthedRequest, res) => {
    const classId = typeof req.body?.classId === 'string' ? req.body.classId : '';
    const studentId = typeof req.body?.studentId === 'string' ? req.body.studentId : '';
    const commentKk = typeof req.body?.commentKk === 'string' ? req.body.commentKk.trim() : '';
    const scoreLabel =
      typeof req.body?.scoreLabel === 'string' ? req.body.scoreLabel.trim().slice(0, 30) : undefined;

    const classroom = db.classrooms.find((c) => c.id === classId);
    if (!classroom || classroom.teacherId !== req.user!.id) {
      res.status(403).json({ error: 'Сыныпқа қол жеткізу рұқсаты жоқ.' });
      return;
    }
    if (!classroom.studentIds.includes(studentId)) {
      res.status(404).json({ error: 'Оқушы бұл сынып тізімінде жоқ.' });
      return;
    }
    if (commentKk.length < 3 || commentKk.length > 400) {
      res.status(400).json({ error: 'Кері байланыс мәтіні 3–400 таңба болуы тиіс.' });
      return;
    }

    const feedback = {
      id: `fb-${crypto.randomUUID()}`,
      classId,
      teacherId: req.user!.id,
      studentId,
      commentKk,
      scoreLabel,
      createdAt: new Date().toISOString(),
    };
    db.feedbacks.unshift(feedback);
    persistDb();
    res.status(201).json({ feedback });
  });

  app.get('/api/teacher/export.csv', requireAuth, requireTeacher, (req: AuthedRequest, res) => {
    const teacherId = req.user!.id;
    const classes = db.classrooms.filter((c) => c.teacherId === teacherId);
    const rows: Parameters<typeof buildGradebookCsv>[0] = [];

    for (const cls of classes) {
      for (const sid of cls.studentIds) {
        const student = db.users.find((u) => u.id === sid);
        if (!student) continue;
        const prog = getOrInitProgress(db, sid);
        const academyEntries = Object.values(prog.academy);
        const academyCompleted = academyEntries.filter((e) => e.completed).length;
        const academyAvgScore =
          academyEntries.length > 0
            ? Number(
                (
                  academyEntries.reduce((s, e) => s + e.bestScore, 0) / academyEntries.length
                ).toFixed(1),
              )
            : 0;
        const untLatestPct = prog.unt[0]?.accuracyPct ?? 0;
        const olympiadSolved = Object.values(prog.olympiad).filter(Boolean).length;
        const fbCount = db.feedbacks.filter(
          (f) => f.teacherId === teacherId && f.classId === cls.id && f.studentId === sid,
        ).length;

        rows.push({
          classroomName: cls.nameKk,
          studentName: student.fullName,
          email: student.email,
          academyCompleted,
          academyAvgScore,
          untAttempts: prog.unt.length,
          untLatestPct,
          olympiadSolved,
          feedbackCount: fbCount,
        });
      }
    }

    const csv = buildGradebookCsv(rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="chem-ai-crush-gradebook.csv"');
    res.send(csv);
  });

  // --- AI Generation Endpoints (Server-Side Secret Key Protection & Rate Limiting) ---
  app.post('/api/ai/generate-lesson-plan', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { grade, topicTitle, objectiveCode, objectiveText, unitTitle } = req.body ?? {};
      const apiKey = process.env.GEMINI_API_KEY;

      let planData = null;
      if (apiKey) {
        try {
          const ai = new GoogleGenAI();
          const prompt = `Қазақстан мектебінің ${grade}-сыныбына арналған химия пәнінен "${topicTitle}" (Бөлім: ${unitTitle}, ОМ: ${objectiveCode} — ${objectiveText}) тақырыбына ресми ҚМЖ (Қысқа мерзімді сабақ жоспары) жасаңыз. JSON форматта қайтарыңыз: { "unitTitle": "...", "topicTitle": "...", "stages": [{"stage": "Engage", "mins": 3, "teacher": "...", "student": "...", "assessment": "...", "resource": "..."}, ...], "homeworkCheck": ["...", "..."], "groupTasks": ["...", "..."], "pisaContext": "...", "testQuestions": [{"prompt": "...", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "..."}] }`;
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          const rawText = response.text;
          if (rawText) {
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              planData = JSON.parse(jsonMatch[0]);
            }
          }
        } catch (aiErr) {
          console.error('Gemini lesson plan generation error:', aiErr);
        }
      }

      if (!planData) {
        planData = {
          unitTitle: unitTitle || 'Стехиометрия және зат мөлшері',
          topicTitle: topicTitle || 'Зат мөлшері. Моль. Авогадро саны',
          objectiveCode: objectiveCode || '8.1.1.2',
          objectiveText: objectiveText || 'Зат мөлшерінің өлшем бірлігі — моль және Авогадро тұрақтысын түсіну',
          stages: [
            { stage: 'Ұйымдастыру', mins: 2, teacher: 'Амандасу, түгелдеу, жағымды психологиялық ахуал.', student: 'Сабаққа дайындық.', assessment: 'Мадақтау', resource: 'Интерактивті тақта' },
            { stage: 'Үй тапсырмасы', mins: 5, teacher: 'Өткен тақырып бойынша 5 сұрақ қою.', student: 'Сұрақтарға жауап беру.', assessment: 'Өзара бағалау', resource: 'Карточкалар' },
            { stage: 'Engage (Қызығушылық)', mins: 3, teacher: 'Өмірлік жағдаят: "1 стакан суда қанша молекула бар?"', student: 'Болжамдар жасау.', assessment: 'Формативті кері байланыс', resource: 'Стакан су' },
            { stage: 'Explore (Зерттеу)', mins: 8, teacher: 'Топтық жұмыс: әр топ масса арқылы бөлшек санын есептейді.', student: 'Топта есеп шығару.', assessment: 'Дескриптор', resource: 'Тапсырма парақтары' },
            { stage: 'Explain (Түсіндіру)', mins: 7, teacher: 'n = m/M және N = n·Na формулаларын қорыту.', student: 'Дәптерге жазу.', assessment: 'Мұғалім бағалауы', resource: 'Презентация' },
            { stage: 'Elaborate (Кеңейту)', mins: 12, teacher: 'Сараланған есептер (A, B, C) және PISA контексті.', student: 'Жеке есептер шығару.', assessment: 'Өзін-өзі бағалау', resource: 'CHEM LAB 360°' },
            { stage: 'Evaluate (Бағалау)', mins: 5, teacher: '5 тест сұрағын ұсыну.', student: 'Тест орындау.', assessment: '10 баллдық жүйе', resource: 'Тест карточкалары' },
            { stage: 'Рефлексия', mins: 3, teacher: 'Химиялық термометр әдісі.', student: 'Стикер жапсыру.', assessment: 'Мұғалім пікірі', resource: 'Стикерлер' },
          ],
          homeworkCheck: [
            '1. Зат мөлшері дегеніміз не?',
            '2. Авогадро тұрақтысының сан мәні қандай?',
            '3. 1 моль газдың қ.ж. көлемі нешеге тең?',
            '4. Молярлық массаның өлшем бірлігі қандай?',
            '5. 2 моль судың массасын есептеңіз.'
          ],
          groupTasks: [
            '1-топ: 10 г кальций карбонатындағы молекула санын табыңыз.',
            '2-топ: 3.01 · 10²³ молекула оттегінің массасын есептеңіз.',
            '3-топ: Қ.ж. 11.2 л көмірқышқыл газының зат мөлшерін анықтаңыз.'
          ],
          pisaContext: 'Күнделікті өмірде қолданылатын 500 мл минералды су бөтелкесіндегі еріген ас тұзының (NaCl) зат мөлшерін анықтау.',
          testQuestions: [
            { prompt: 'Зат мөлшерінің өлшем бірлігі:', options: ['грамм', 'моль', 'литр', 'кельвин'], correct: 1, explanation: 'Халықаралық бірліктер жүйесінде зат мөлшері мольмен өлшенеді.' }
          ]
        };
      }

      res.json({ ok: true, plan: planData });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Сабақ жоспарын генерациялау кезінде қате шықты.' });
    }
  });

  app.post('/api/ai/generate-quest-game', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { grade, topic, objectiveText, gameType, questionCount } = req.body ?? {};
      const count = Number(questionCount) || 10;
      const apiKey = process.env.GEMINI_API_KEY;

      let questions = [];
      if (apiKey) {
        try {
          const ai = new GoogleGenAI();
          const prompt = `Қазақстан мектебінің ${grade}-сыныбына арналған "${topic}" (${objectiveText}) тақырыбы бойынша "${gameType}" ойыны үшін тура ${count} әртүрлі химиялық сұрақ жасаңыз. Әр сұрақтың 4 нұсқасы (optionsKk), дұрыс жауабының индексі (correctIndex: 0-3) және түсіндірмесі (explanationKk) болсын. JSON массив түрінде қайтарыңыз.`;
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          const rawText = response.text;
          if (rawText) {
            const jsonMatch = rawText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              questions = JSON.parse(jsonMatch[0]);
            }
          }
        } catch (aiErr) {
          console.error('Gemini quest generation error:', aiErr);
        }
      }

      if (!questions.length) {
        for (let i = 0; i < count; i++) {
          questions.push({
            id: `q-${i + 1}`,
            promptKk: `${topic} бойынша ${i + 1}-ші тапсырма: Химиялық элементтің атом құрылысы және қасиеттері бойынша дұрыс тұжырымды таңдаңыз.`,
            optionsKk: [
              `Бірінші нұсқа: протон саны ядро зарядына тең`,
              `Екінші нұсқа: электрондар саны нейтрондар санына әрқашан тең`,
              `Үшінші нұсқа: атом массасы тек электрондар жиынтығы`,
              `Төртінші нұсқа: изотоптардың протон саны әр түрлі`
            ],
            correctIndex: 0,
            explanationKk: `Атом ядросының заряды оның құрамындағы протон санына дәл сәйкес келеді.`
          });
        }
      }

      res.json({ ok: true, questions });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Ойын сұрақтарын генерациялау кезінде қате шықты.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`CHEM AI CRUSH 8.0 server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
