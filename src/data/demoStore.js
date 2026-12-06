// Almacenamiento local temporal para el prototipo en versión beta.
// Mantiene 3 cuentas de prueba con datos ficticios y permite probar el flujo
// completo sin conectar aún la base de datos externa.

const USERS_KEY = 'tutly_beta_users_v1';
const DOUBTS_KEY = 'tutly_beta_doubts_v1';
const SESSION_KEY = 'tutly_beta_session_v1';

export const TEAM_EMAIL = 'equipo@tutly.app';
export const PRIVACY_EMAIL = 'privacidad@tutly.app';

export const SEED_USERS = [
  {
    id: 'u-prueba1',
    name: 'Estudiante Uno',
    email: 'prueba1@ejemplo.com',
    password: 'Prueba123!',
    role: 'estudiante',
    course: '2.º BGU, paralelo A',
    subject: '',
    isDemoSeed: true,
  },
  {
    id: 'u-prueba2',
    name: 'Estudiante Dos',
    email: 'prueba2@ejemplo.com',
    password: 'Prueba123!',
    role: 'estudiante',
    course: '3.º BGU, paralelo B',
    subject: '',
    isDemoSeed: true,
  },
  {
    id: 'u-prueba3',
    name: 'Docente Prueba',
    email: 'prueba3@ejemplo.com',
    password: 'Prueba123!',
    role: 'docente',
    course: '',
    subject: 'Matemáticas',
    isDemoSeed: true,
  },
];

export const SEED_DOUBTS = [
  {
    id: 'd-demo-1',
    authorId: 'u-prueba1',
    authorName: 'Estudiante Uno',
    authorCourse: '2.º BGU, paralelo A',
    subject: 'Matemáticas',
    question:
      'No entiendo cómo despejar x en la ecuación cuadrática x² - 5x + 6 = 0 usando factorización. ¿Por qué cambian los signos al sacar la respuesta?',
    imageDataUrl: '',
    status: 'resuelta',
    createdAt: '2026-12-05T14:20:00.000Z',
    resolvedAt: '2026-12-05T14:32:00.000Z',
    tutorName: 'Docente Prueba',
    tutorReplyText:
      'Busca dos números que multiplicados den +6 y sumados den -5: son -2 y -3. Por eso queda (x - 2)(x - 3) = 0. Al igualar cada paréntesis a cero (x - 2 = 0), el número pasa al otro lado sumando, así que x₁ = 2 y x₂ = 3.',
    audioDataUrl: '',
    audioDurationSec: 28,
  },
  {
    id: 'd-demo-2',
    authorId: 'u-prueba1',
    authorName: 'Estudiante Uno',
    authorCourse: '2.º BGU, paralelo A',
    subject: 'Física',
    question:
      'En caída libre, ¿por qué se usa siempre g = 9.8 m/s² tanto para una piedra como para una pelota si tienen distinta masa?',
    imageDataUrl: '',
    status: 'pendiente',
    createdAt: '2026-12-05T15:10:00.000Z',
    resolvedAt: '',
    tutorName: '',
    tutorReplyText: '',
    audioDataUrl: '',
    audioDurationSec: 0,
  },
  {
    id: 'd-demo-3',
    authorId: 'u-prueba2',
    authorName: 'Estudiante Dos',
    authorCourse: '3.º BGU, paralelo B',
    subject: 'Química',
    question:
      'No logro balancear por tanteo la reacción Fe + O₂ → Fe₂O₃. Siempre me queda impar el oxígeno del lado derecho.',
    imageDataUrl: '',
    status: 'pendiente',
    createdAt: '2026-12-05T16:05:00.000Z',
    resolvedAt: '',
    tutorName: '',
    tutorReplyText: '',
    audioDataUrl: '',
    audioDurationSec: 0,
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function ensureSeedData() {
  if (!safeRead(USERS_KEY, null)) {
    safeWrite(USERS_KEY, SEED_USERS);
  }
  if (!safeRead(DOUBTS_KEY, null)) {
    safeWrite(DOUBTS_KEY, SEED_DOUBTS);
  }
}

export function resetDemoData() {
  safeWrite(USERS_KEY, SEED_USERS);
  safeWrite(DOUBTS_KEY, SEED_DOUBTS);
  localStorage.removeItem(SESSION_KEY);
}

export function getUsers() {
  ensureSeedData();
  return safeRead(USERS_KEY, SEED_USERS) || [];
}

export function getSessionUser() {
  ensureSeedData();
  const sessionId = safeRead(SESSION_KEY, null);
  if (!sessionId) return null;
  const users = getUsers();
  return users.find((u) => u.id === sessionId) || null;
}

export function loginWithCredentials(email, password) {
  const normalized = email.trim().toLowerCase();
  const users = getUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === normalized && u.password === password
  );
  if (!found) {
    return { ok: false, error: 'Correo o contraseña incorrectos.' };
  }
  safeWrite(SESSION_KEY, found.id);
  return { ok: true, user: found };
}

export function loginQuickDemo(email) {
  const users = getUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!found) {
    return { ok: false, error: 'Usuario de prueba no encontrado. Usa "Restaurar datos demo".' };
  }
  safeWrite(SESSION_KEY, found.id);
  return { ok: true, user: found };
}

export function registerUser({ name, email, password, role, course, subject, acceptedPrivacy }) {
  if (!acceptedPrivacy) {
    return { ok: false, error: 'Debes leer y aceptar la Política de Privacidad para continuar.' };
  }
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanName || !cleanEmail || !password) {
    return { ok: false, error: 'Completa todos los campos obligatorios.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }
  if (role === 'estudiante' && !course.trim()) {
    return { ok: false, error: 'Indica tu curso y paralelo (por ejemplo: 2.º BGU, paralelo A).' };
  }
  if (role === 'docente' && !subject.trim()) {
    return { ok: false, error: 'Indica tu materia principal (por ejemplo: Matemáticas).' };
  }

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'Ya existe una cuenta registrada con ese correo.' };
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password,
    role,
    course: role === 'estudiante' ? course.trim() : '',
    subject: role === 'docente' ? subject.trim() : '',
    acceptedPrivacyAt: new Date().toISOString(),
    isDemoSeed: false,
  };

  safeWrite(USERS_KEY, [...users, newUser]);
  safeWrite(SESSION_KEY, newUser.id);
  return { ok: true, user: newUser };
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function deleteCurrentAccount() {
  const current = getSessionUser();
  if (!current) return false;
  const remainingUsers = getUsers().filter((u) => u.id !== current.id);
  const remainingDoubts = getDoubts().filter((d) => d.authorId !== current.id);
  safeWrite(USERS_KEY, remainingUsers);
  safeWrite(DOUBTS_KEY, remainingDoubts);
  localStorage.removeItem(SESSION_KEY);
  return true;
}

export function getDoubts() {
  ensureSeedData();
  const list = safeRead(DOUBTS_KEY, SEED_DOUBTS) || [];
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function createDoubt({ user, subject, question, imageDataUrl }) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion) {
    return { ok: false, error: 'Describe brevemente tu duda antes de enviarla.' };
  }
  const newDoubt = {
    id: `d-${Date.now()}`,
    authorId: user.id,
    authorName: user.name,
    authorCourse: user.course || 'Sin curso',
    subject: subject.trim() || 'General',
    question: cleanQuestion,
    imageDataUrl: imageDataUrl || '',
    status: 'pendiente',
    createdAt: new Date().toISOString(),
    resolvedAt: '',
    tutorName: '',
    tutorReplyText: '',
    audioDataUrl: '',
    audioDurationSec: 0,
  };
  const doubts = getDoubts();
  const saved = safeWrite(DOUBTS_KEY, [newDoubt, ...doubts]);
  if (!saved) {
    return {
      ok: false,
      error: 'El archivo adjunto es demasiado pesado para el navegador. Intenta con una imagen más liviana.',
    };
  }
  return { ok: true, doubt: newDoubt };
}

export function resolveDoubt(doubtId, { tutorName, tutorReplyText, audioDataUrl, audioDurationSec }) {
  const cleanReply = tutorReplyText.trim();
  if (!cleanReply && !audioDataUrl) {
    return { ok: false, error: 'Graba un audio corto o escribe una explicación para resolver la duda.' };
  }
  const doubts = getDoubts();
  const updated = doubts.map((d) =>
    d.id === doubtId
      ? {
          ...d,
          status: 'resuelta',
          resolvedAt: new Date().toISOString(),
          tutorName,
          tutorReplyText: cleanReply,
          audioDataUrl: audioDataUrl || '',
          audioDurationSec: audioDurationSec || 0,
        }
      : d
  );
  const saved = safeWrite(DOUBTS_KEY, updated);
  if (!saved) {
    return {
      ok: false,
      error: 'El audio excede la capacidad local del navegador. Graba un audio más corto (máx. 60 s).',
    };
  }
  return { ok: true };
}
