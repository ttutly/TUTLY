import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export const TEAM_EMAIL = 'ttutly7@gmail.com';
export const PRIVACY_EMAIL = 'ttutly7@gmail.com';

const MEDIA_BUCKET = 'tutorias-media';
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_USER_PASSWORD || 'Prueba123!';

export const SEED_USERS = [
  {
    id: '34ad27f0-c64d-407b-8477-d5ea30e43093',
    name: 'Estudiante Uno',
    email: 'prueba1@tutly.com',
    role: 'estudiante',
    course: '2.º BGU, paralelo A',
    subject: '',
    isDemoSeed: true,
  },
  {
    id: '559e6d63-bd16-465e-b4ba-94283b72406c',
    name: 'Estudiante Dos',
    email: 'prueba2@tutly.com',
    role: 'estudiante',
    course: '3.º BGU, paralelo B',
    subject: '',
    isDemoSeed: true,
  },
  {
    id: '611b4933-99f0-433a-8477-9d7280930626',
    name: 'Docente Prueba',
    email: 'prueba3@tutly.com',
    role: 'docente',
    course: '',
    subject: 'Matemáticas',
    isDemoSeed: true,
  },
];

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.local.'
    );
  }
  return supabase;
}

function mapProfileRow(row, fallbackEmail = '') {
  if (!row) return null;
  return {
    id: row.id,
    name: row.nombre || 'Usuario',
    email: row.email || fallbackEmail || '',
    role: row.role === 'docente' ? 'docente' : 'estudiante',
    course: row.curso || '',
    subject: row.materia || '',
    isDemoSeed: Boolean(row.is_demo_seed),
  };
}

function translateAuthError(error, fallback) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
  }
  if (msg.includes('user already registered')) {
    return 'Ya existe una cuenta registrada con ese correo.';
  }
  if (msg.includes('rate limit') || error?.status === 429) {
    return 'Demasiados intentos en poco tiempo. Espera un momento o usa una cuenta de prueba.';
  }
  if (msg.includes('password') && msg.includes('6')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (msg.includes('invalid') && msg.includes('email')) {
    return 'Ingresa un correo electrónico válido.';
  }
  return error?.message || fallback;
}

async function fetchOrEnsureProfile(authUser) {
  const client = requireSupabase();
  if (!authUser) return null;

  const { data: existing, error: selectErr } = await client
    .from('profiles')
    .select('id, nombre, email, role, curso, materia, is_demo_seed')
    .eq('id', authUser.id)
    .maybeSingle();

  if (selectErr) {
    throw selectErr;
  }
  if (existing) {
    return mapProfileRow(existing, authUser.email);
  }

  const meta = authUser.user_metadata || {};
  const role = meta.role === 'docente' ? 'docente' : 'estudiante';
  const payload = {
    id: authUser.id,
    nombre: (meta.name || meta.nombre || authUser.email?.split('@')[0] || 'Usuario').trim(),
    email: (authUser.email || '').trim().toLowerCase(),
    role,
    curso: role === 'estudiante' ? (meta.course || meta.curso || '').trim() : '',
    materia: role === 'docente' ? (meta.subject || meta.materia || '').trim() : '',
    accepted_privacy_at: new Date().toISOString(),
    is_demo_seed: Boolean(meta.is_demo_seed),
  };

  const { data: inserted, error: upsertErr } = await client
    .from('profiles')
    .upsert(payload, { onConflict: 'id', ignoreDuplicates: true })
    .select('id, nombre, email, role, curso, materia, is_demo_seed')
    .maybeSingle();

  if (upsertErr) {
    throw upsertErr;
  }
  return mapProfileRow(inserted || payload, authUser.email);
}

export function subscribeAuthChange(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.unsubscribe();
}

export function subscribeDoubtsChange(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const channel = supabase
    .channel('tutly-dudas-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'dudas' },
      () => {
        callback();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function getSessionUser() {
  if (!isSupabaseConfigured || !supabase) return null;
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.user) return null;

  try {
    return await fetchOrEnsureProfile(session.user);
  } catch {
    return null;
  }
}

export async function loginWithCredentials(email, password) {
  try {
    const client = requireSupabase();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Ingresa tu correo y contraseña.' };
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data?.user) {
      return { ok: false, error: translateAuthError(error, 'Correo o contraseña incorrectos.') };
    }

    const profile = await fetchOrEnsureProfile(data.user);
    return { ok: true, user: profile };
  } catch (err) {
    return { ok: false, error: translateAuthError(err, 'No se pudo iniciar sesión.') };
  }
}

export async function loginQuickDemo(email) {
  return loginWithCredentials(email, DEMO_PASSWORD);
}

export async function registerUser({ name, email, password, role, course, subject, acceptedPrivacy }) {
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

  try {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          name: cleanName,
          role,
          course: role === 'estudiante' ? course.trim() : '',
          subject: role === 'docente' ? subject.trim() : '',
          is_demo_seed: false,
        },
      },
    });

    if (error) {
      return { ok: false, error: translateAuthError(error, 'No se pudo crear la cuenta.') };
    }

    if (!data?.session) {
      return {
        ok: true,
        needsEmailConfirmation: true,
        user: null,
      };
    }

    const profile = await fetchOrEnsureProfile(data.user);
    return { ok: true, needsEmailConfirmation: false, user: profile };
  } catch (err) {
    return { ok: false, error: translateAuthError(err, 'No se pudo crear la cuenta.') };
  }
}

export async function logoutUser() {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.signOut();
}

export async function deleteCurrentAccount() {
  try {
    const client = requireSupabase();
    const current = await getSessionUser();
    if (!current) return { ok: false, error: 'No hay una sesión activa.' };

    // Remove user's uploaded media paths (best effort) before deleting rows
    const { data: userDoubts } = await client
      .from('dudas')
      .select('image_url, audio_url, is_demo_seed')
      .eq('author_id', current.id);

    const ownPaths = [];
    if (Array.isArray(userDoubts)) {
      for (const row of userDoubts) {
        if (current.isDemoSeed && row.is_demo_seed) continue;
        if (isStoragePath(row.image_url) && row.image_url.startsWith(`${current.id}/`)) {
          ownPaths.push(row.image_url);
        }
        if (isStoragePath(row.audio_url) && row.audio_url.startsWith(`${current.id}/`)) {
          ownPaths.push(row.audio_url);
        }
      }
    }
    if (ownPaths.length > 0) {
      await client.storage.from(MEDIA_BUCKET).remove(ownPaths);
    }

    if (current.isDemoSeed) {
      const { error: demoDelErr } = await client
        .from('dudas')
        .delete()
        .eq('author_id', current.id)
        .eq('is_demo_seed', false);
      if (demoDelErr) {
        return { ok: false, error: 'No se pudieron eliminar tus consultas de prueba.' };
      }
      await client.auth.signOut();
      return { ok: true, isDemo: true };
    }

    const { error: dudasErr } = await client.from('dudas').delete().eq('author_id', current.id);
    if (dudasErr) {
      return { ok: false, error: 'No se pudieron eliminar tus consultas en la base de datos.' };
    }

    const { error: profileErr } = await client.from('profiles').delete().eq('id', current.id);
    if (profileErr) {
      return { ok: false, error: 'No se pudo eliminar tu perfil en la base de datos.' };
    }

    await client.auth.signOut();
    return { ok: true, isDemo: false };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudo eliminar la cuenta.' };
  }
}

export async function resetDemoData() {
  try {
    const client = requireSupabase();
    const { error } = await client.rpc('restore_demo_data');
    if (error) {
      return { ok: false, error: 'No se pudieron restaurar las consultas de prueba.' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudieron restaurar las consultas de prueba.' };
  }
}

function isStoragePath(value) {
  return Boolean(
    value &&
      !value.startsWith('http://') &&
      !value.startsWith('https://') &&
      !value.startsWith('data:') &&
      !value.startsWith('blob:')
  );
}

async function resolveSignedMediaMap(rows) {
  const paths = [];
  for (const row of rows) {
    if (isStoragePath(row.image_url)) paths.push(row.image_url);
    if (isStoragePath(row.audio_url)) paths.push(row.audio_url);
  }
  const uniquePaths = [...new Set(paths)];
  if (uniquePaths.length === 0) return new Map();

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrls(uniquePaths, 3600);

  const map = new Map();
  if (!error && Array.isArray(data)) {
    for (const item of data) {
      if (item.path && item.signedUrl) {
        map.set(item.path, item.signedUrl);
      }
    }
  }
  return map;
}

function mapDudaRow(row, mediaMap) {
  const imageUrl = isStoragePath(row.image_url)
    ? mediaMap.get(row.image_url) || ''
    : row.image_url || '';
  const audioUrl = isStoragePath(row.audio_url)
    ? mediaMap.get(row.audio_url) || ''
    : row.audio_url || '';

  return {
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name || 'Estudiante',
    authorCourse: row.author_course || 'Sin curso',
    subject: row.subject || 'General',
    question: row.question || '',
    imagePath: row.image_url || '',
    imageDataUrl: imageUrl,
    status: row.status === 'resuelta' ? 'resuelta' : 'pendiente',
    createdAt: row.created_at,
    resolvedAt: row.resolved_at || '',
    tutorName: row.tutor_name || '',
    tutorReplyText: row.tutor_reply_text || '',
    audioPath: row.audio_url || '',
    audioDataUrl: audioUrl,
    audioDurationSec: row.audio_duration_sec || 0,
  };
}

export async function getDoubts() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('dudas')
    .select(
      'id, author_id, author_name, author_course, subject, question, image_url, status, created_at, resolved_at, tutor_name, tutor_reply_text, audio_url, audio_duration_sec'
    )
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data)) return [];
  const mediaMap = await resolveSignedMediaMap(data);
  return data.map((row) => mapDudaRow(row, mediaMap));
}

async function uploadMediaBlob({ userId, folder, blob, extension, contentType }) {
  const client = requireSupabase();
  const fileId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const path = `${userId}/${folder}/${fileId}.${extension}`;

  const { error } = await client.storage.from(MEDIA_BUCKET).upload(path, blob, {
    contentType,
    upsert: false,
  });
  if (error) {
    throw error;
  }
  return path;
}

export async function createDoubt({ user, subject, question, imageBlob, clientRequestId }) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion) {
    return { ok: false, error: 'Describe brevemente tu duda antes de enviarla.' };
  }

  try {
    const client = requireSupabase();
    let imagePath = '';
    if (imageBlob) {
      imagePath = await uploadMediaBlob({
        userId: user.id,
        folder: 'doubts',
        blob: imageBlob,
        extension: 'jpg',
        contentType: 'image/jpeg',
      });
    }

    const requestId =
      clientRequestId ||
      (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : null);

    const { error } = await client.from('dudas').insert({
      author_id: user.id,
      subject: subject.trim() || 'General',
      question: cleanQuestion,
      image_url: imagePath,
      client_request_id: requestId,
    });

    if (error) {
      if (error.code === '23505') {
        return { ok: true, deduplicated: true };
      }
      return {
        ok: false,
        error: 'No se pudo enviar la duda a Supabase. Verifica tu conexión e intenta de nuevo.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'No se pudo subir la imagen o guardar la duda. Intenta con una foto más liviana.',
    };
  }
}

function getAudioExtension(mimeType = '') {
  if (mimeType.includes('mp4')) return 'm4a';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mpeg') || mimeType.includes('mp3')) return 'mp3';
  if (mimeType.includes('wav')) return 'wav';
  return 'webm';
}

export async function resolveDoubt(
  doubtId,
  { user, tutorName, tutorReplyText, audioBlob, existingAudioPath, audioDurationSec }
) {
  const cleanReply = tutorReplyText.trim();
  if (!cleanReply && !audioBlob && !existingAudioPath) {
    return {
      ok: false,
      error: 'Graba un audio corto o escribe una explicación para resolver la duda.',
    };
  }

  try {
    const client = requireSupabase();
    let finalAudioPath = existingAudioPath || '';
    if (audioBlob) {
      const rawMimeType = audioBlob.type || 'audio/webm';
      const contentType = rawMimeType.split(';')[0].trim() || 'audio/webm';
      finalAudioPath = await uploadMediaBlob({
        userId: user.id,
        folder: 'replies',
        blob: audioBlob,
        extension: getAudioExtension(contentType),
        contentType,
      });
    }

    const { error } = await client
      .from('dudas')
      .update({
        status: 'resuelta',
        tutor_name: tutorName || user.name,
        tutor_reply_text: cleanReply,
        audio_url: finalAudioPath,
        audio_duration_sec: audioDurationSec || 0,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', doubtId);

    if (error) {
      return { ok: false, error: 'No se pudo guardar la explicación en Supabase.' };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'No se pudo subir el audio. Graba un clip más corto (máx. 3 MB).',
    };
  }
}
