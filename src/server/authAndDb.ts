/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type UserRole = 'teacher' | 'student';

export interface DbUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade?: number;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade?: number;
  createdAt: string;
}

export interface DbClassroom {
  id: string;
  nameKk: string;
  grade: number;
  joinCode: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
}

export interface DbAssignment {
  id: string;
  classId: string;
  teacherId: string;
  titleKk: string;
  moduleType: 'academy' | 'unt' | 'olympiad' | 'lab3d';
  dueDate: string;
  instructionsKk: string;
  createdAt: string;
}

export interface DbFeedback {
  id: string;
  classId: string;
  teacherId: string;
  studentId: string;
  commentKk: string;
  scoreLabel?: string;
  createdAt: string;
}

export interface StudentProgressRecord {
  academy: Record<
    string,
    {
      lessonId: string;
      bestScore: number;
      totalQuestions: number;
      completed: boolean;
      updatedAt: string;
    }
  >;
  unt: Array<{
    id: string;
    modeKk: string;
    score: number;
    total: number;
    accuracyPct: number;
    weakestTopicKk: string | null;
    createdAt: string;
  }>;
  olympiad: Record<string, boolean>;
  labsCompleted: number;
  labResults?: Record<
    string,
    {
      labId: string;
      titleKk: string;
      score: number;
      maxScore: number;
      completedAt: string;
    }
  >;
}

export interface ChemDatabase {
  users: DbUser[];
  classrooms: DbClassroom[];
  assignments: DbAssignment[];
  feedbacks: DbFeedback[];
  progressByUser: Record<string, StudentProgressRecord>;
}

const RUNTIME_SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export function sanitizeUser(user: DbUser): SafeUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    grade: user.grade,
    createdAt: user.createdAt,
  };
}

export function hashPassword(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export interface TokenPayload {
  sub: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(user: SafeUser, ttlMs = 1000 * 60 * 60 * 12): string {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    exp: Date.now() + ttlMs,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  try {
    const [body, sig] = token.split('.');
    if (!body || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', RUNTIME_SESSION_SECRET)
      .update(body)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as TokenPayload;
    if (!payload.sub || !payload.role || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function emptyDb(): ChemDatabase {
  return {
    users: [],
    classrooms: [],
    assignments: [],
    feedbacks: [],
    progressByUser: {},
  };
}

export function loadDatabase(dbFilePath: string): ChemDatabase {
  try {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(dbFilePath)) {
      const initial = emptyDb();
      fs.writeFileSync(dbFilePath, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(dbFilePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ChemDatabase>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      classrooms: Array.isArray(parsed.classrooms) ? parsed.classrooms : [],
      assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
      feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : [],
      progressByUser:
        parsed.progressByUser && typeof parsed.progressByUser === 'object'
          ? parsed.progressByUser
          : {},
    };
  } catch {
    return emptyDb();
  }
}

export function saveDatabase(dbFilePath: string, db: ChemDatabase): void {
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(dbFilePath, JSON.stringify(db, null, 2), 'utf-8');
}

export function getOrInitProgress(db: ChemDatabase, userId: string): StudentProgressRecord {
  if (!db.progressByUser[userId]) {
    db.progressByUser[userId] = {
      academy: {},
      unt: [],
      olympiad: {},
      labsCompleted: 0,
    };
  }
  return db.progressByUser[userId];
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  // Mitigate spreadsheet CSV formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildGradebookCsv(
  rows: Array<{
    classroomName: string;
    studentName: string;
    email: string;
    academyCompleted: number;
    academyAvgScore: number;
    untAttempts: number;
    untLatestPct: number;
    olympiadSolved: number;
    feedbackCount: number;
  }>,
): string {
  const header = [
    'Сынып',
    'Оқушының аты-жөні',
    'Email',
    'Аяқталған сабақтар',
    'Сабақ тесті орташа балы (/10)',
    'ҰБТ талпыныс саны',
    'Соңғы ҰБТ нәтижесі (%)',
    'Шешілген олимпиада есептері',
    'Мұғалім кері байланыс саны',
  ]
    .map(escapeCsvCell)
    .join(',');

  const lines = rows.map((r) =>
    [
      r.classroomName,
      r.studentName,
      r.email,
      r.academyCompleted,
      r.academyAvgScore,
      r.untAttempts,
      r.untLatestPct,
      r.olympiadSolved,
      r.feedbackCount,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  // Prefix with UTF-8 BOM for Kazakh Cyrillic compatibility in Excel
  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}
