import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import {
  createDoubt,
  deleteCurrentAccount,
  getDoubts,
  getSessionUser,
  resolveDoubt,
  subscribeAuthChange,
  subscribeDoubtsChange,
} from './data/demoStore';

const SUBJECT_OPTIONS = [
  'Matemáticas',
  'Física',
  'Química',
  'Biología',
  'Lengua y Literatura',
  'Historia',
  'Inglés',
  'Otra',
];

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('es-EC', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(
          new Error(
            'Formato de imagen no compatible (si usas iPhone, elige JPG/PNG o captura de pantalla).'
          )
        );
      img.onload = () => {
        const maxSide = 900;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('No se pudo comprimir la imagen.'));
              return;
            }
            resolve({
              blob,
              previewUrl: URL.createObjectURL(blob),
            });
          },
          'image/jpeg',
          0.72
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function pickAudioMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

export default function Panel() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [doubts, setDoubts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Student form state
  const [subject, setSubject] = useState('Matemáticas');
  const [question, setQuestion] = useState('');
  const [imageBlob, setImageBlob] = useState(null);
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [isSubmittingDoubt, setIsSubmittingDoubt] = useState(false);
  const [studentMsg, setStudentMsg] = useState('');
  const [studentErr, setStudentErr] = useState('');

  // Teacher filter & active reply state
  const [filter, setFilter] = useState('pendiente');
  const [activeDoubtId, setActiveDoubtId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [existingAudioPath, setExistingAudioPath] = useState('');
  const [audioDataUrl, setAudioDataUrl] = useState('');
  const [audioDuration, setAudioDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [tutorErr, setTutorErr] = useState('');
  const [tutorMsg, setTutorMsg] = useState('');

  // Delete account confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Speech synthesis playback state
  const [speakingId, setSpeakingId] = useState(null);

  const isDeletingRef = useRef(false);
  const imageInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    let active = true;
    const loadPanel = async () => {
      const current = await getSessionUser();
      if (!active) return;
      if (!current) {
        navigate('/login', { replace: true });
        return;
      }
      setUser(current);
      const list = await getDoubts();
      if (active) {
        setDoubts(list);
        setIsLoading(false);
      }
    };
    loadPanel();

    const unsubscribeAuth = subscribeAuthChange((session) => {
      if (!session && active && !isDeletingRef.current) {
        navigate('/login', { replace: true });
      }
    });

    const unsubscribeDoubts = subscribeDoubtsChange(async () => {
      if (!active) return;
      const updated = await getDoubts();
      if (active) setDoubts(updated);
    });

    const handleFocusRefresh = async () => {
      if (!active) return;
      const updated = await getDoubts();
      if (active) setDoubts(updated);
    };
    window.addEventListener('focus', handleFocusRefresh);

    return () => {
      active = false;
      unsubscribeAuth();
      unsubscribeDoubts();
      window.removeEventListener('focus', handleFocusRefresh);
    };
  }, [navigate]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-paper)', color: 'var(--ink)' }}>
        <Navbar />
        <main style={{ maxWidth: '920px', margin: '0 auto', padding: '48px 16px', textAlign: 'center', color: 'var(--ink-muted)' }}>
          Cargando tu espacio de tutoría...
        </main>
      </div>
    );
  }

  if (!user) return null;

  const refreshDoubts = async () => {
    setIsRefreshing(true);
    try {
      const list = await getDoubts();
      setDoubts(list);
    } finally {
      setIsRefreshing(false);
    }
  };

  const clearSelectedImage = () => {
    if (imageDataUrl.startsWith('blob:')) URL.revokeObjectURL(imageDataUrl);
    setImageBlob(null);
    setImageDataUrl('');
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const clearSelectedAudio = () => {
    if (audioDataUrl.startsWith('blob:')) URL.revokeObjectURL(audioDataUrl);
    setAudioBlob(null);
    setExistingAudioPath('');
    setAudioDataUrl('');
    setAudioDuration(0);
    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStudentErr('');
    try {
      const { blob, previewUrl } = await compressImageFile(file);
      if (imageDataUrl.startsWith('blob:')) URL.revokeObjectURL(imageDataUrl);
      setImageBlob(blob);
      setImageDataUrl(previewUrl);
    } catch (err) {
      setStudentErr(err.message || 'No se pudo procesar la foto.');
    }
  };

  const handleCreateDoubt = async (e) => {
    e.preventDefault();
    if (isSubmittingDoubt) return;
    setStudentErr('');
    setStudentMsg('');
    setIsSubmittingDoubt(true);
    try {
      const res = await createDoubt({
        user,
        subject,
        question,
        imageBlob,
      });
      if (!res.ok) {
        setStudentErr(res.error);
        return;
      }
      setQuestion('');
      clearSelectedImage();
      setStudentMsg('¡Duda enviada! Ya aparece en tu lista para que un docente la responda.');
      await refreshDoubts();
    } finally {
      setIsSubmittingDoubt(false);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setTutorErr('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setTutorErr('Tu navegador no permite grabar micrófono aquí. Puedes escribir la explicación o adjuntar un archivo de audio.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const supportedType = pickAudioMimeType();
      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || supportedType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (audioDataUrl.startsWith('blob:')) URL.revokeObjectURL(audioDataUrl);
        setAudioBlob(blob);
        setExistingAudioPath('');
        setAudioDataUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      setAudioDuration(0);
      setAudioBlob(null);
      setExistingAudioPath('');
      setAudioDataUrl('');

      let elapsed = 0;
      timerRef.current = setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        setAudioDuration(elapsed);
        if (elapsed >= 60) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setTutorErr('No se concedió permiso al micrófono (o requiere HTTPS). Puedes escribir la explicación o subir un audio.');
    }
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTutorErr('');
    if (file.size > 3_000_000) {
      setTutorErr('El audio supera 3 MB. Usa un clip corto para esta prueba.');
      return;
    }
    if (audioDataUrl.startsWith('blob:')) URL.revokeObjectURL(audioDataUrl);
    setAudioBlob(file);
    setExistingAudioPath('');
    setAudioDataUrl(URL.createObjectURL(file));
    setAudioDuration(0);
  };

  const handleResolveDoubt = async (e, doubtId) => {
    e.preventDefault();
    if (isSubmittingReply) return;
    setTutorErr('');
    setTutorMsg('');
    if (isRecording) stopRecording();
    setIsSubmittingReply(true);
    try {
      const res = await resolveDoubt(doubtId, {
        user,
        tutorName: user.name,
        tutorReplyText: replyText,
        audioBlob,
        existingAudioPath,
        audioDurationSec: audioDuration,
      });
      if (!res.ok) {
        setTutorErr(res.error);
        return;
      }
      setActiveDoubtId(null);
      setReplyText('');
      clearSelectedAudio();
      setTutorMsg('Explicación enviada. El estudiante ya puede verla y escucharla.');
      await refreshDoubts();
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const toggleSpeakText = (doubtId, text) => {
    if (!('speechSynthesis' in window) || !text) return;
    if (speakingId === doubtId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-EC';
    utterance.rate = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(doubtId);
    window.speechSynthesis.speak(utterance);
  };

  const handleDeleteAccount = async () => {
    if (isDeleting) return;
    setDeleteErr('');
    setIsDeleting(true);
    isDeletingRef.current = true;
    try {
      const res = await deleteCurrentAccount();
      if (!res?.ok) {
        isDeletingRef.current = false;
        setDeleteErr(res?.error || 'No se pudo eliminar la cuenta. Intenta nuevamente.');
        return;
      }
      navigate('/login?deleted=1', { replace: true });
    } catch {
      isDeletingRef.current = false;
      setDeleteErr('Ocurrió un error al eliminar la cuenta.');
    } finally {
      setIsDeleting(false);
    }
  };

  const myDoubts = doubts.filter((d) => d.authorId === user.id);
  const filteredTutorDoubts = doubts.filter((d) => (filter === 'todas' ? true : d.status === filter));

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-paper)', color: 'var(--ink)' }}>
      <Navbar />

      <main style={{ maxWidth: '920px', margin: '0 auto', padding: 'clamp(22px, 4vw, 44px) 16px 64px' }}>

        {/* User summary bar */}
        <section
          className="tly-card"
          style={{
            padding: '18px 20px',
            marginBottom: '20px',
            borderLeft: '4px solid var(--primary)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink)' }}>{user.name}</h1>
              <span
                style={{
                  padding: '2px 10px',
                  borderRadius: '999px',
                  fontSize: '.69rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  background: user.role === 'docente' ? 'var(--accent-soft)' : 'var(--primary-soft)',
                  color: user.role === 'docente' ? 'var(--accent-ink)' : 'var(--primary)',
                  border: user.role === 'docente' ? '1px solid var(--accent-border)' : '1px solid var(--primary-border)',
                }}
              >
                {user.role === 'docente' ? 'Docente / Tutor' : 'Estudiante'}
              </span>
            </div>
            <p style={{ fontSize: '.84rem', color: 'var(--ink-muted)' }}>
              {user.role === 'docente' ? `Materia: ${user.subject}` : `Curso: ${user.course}`} · {user.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm((v) => !v)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger)',
              fontSize: '.79rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Eliminar mi cuenta y datos
          </button>
        </section>

        {/* Delete confirmation panel */}
        {showDeleteConfirm && (
          <section
            style={{
              background: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '20px',
            }}
          >
            <h2 style={{ fontSize: '.98rem', fontWeight: 700, color: '#991B1B', marginBottom: '6px' }}>
              ¿Seguro que deseas borrar tu cuenta y todos tus datos?
            </h2>
            <p style={{ fontSize: '.85rem', color: '#7F1D1D', lineHeight: 1.6, marginBottom: '14px' }}>
              Esta acción eliminará tu perfil, tu sesión y todas las dudas o imágenes que hayas publicado en esta aplicación.
            </p>
            {deleteErr && (
              <p style={{ fontSize: '.84rem', color: '#B91C1C', fontWeight: 600, marginBottom: '12px' }}>
                {deleteErr}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteAccount}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--danger)',
                  color: '#fff',
                  fontSize: '.83rem',
                  fontWeight: 700,
                  cursor: isDeleting ? 'wait' : 'pointer',
                  opacity: isDeleting ? 0.7 : 1,
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {isDeleting ? 'Eliminando...' : 'Sí, eliminar mi cuenta y mis datos'}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="tly-btn-secondary"
                style={{ padding: '9px 16px', fontSize: '.83rem' }}
              >
                Cancelar
              </button>
            </div>
          </section>
        )}

        {/* ════════════════════════ STUDENT VIEW ════════════════════════ */}
        {user.role === 'estudiante' ? (
          <div style={{ display: 'grid', gap: '24px' }}>
            {/* New Doubt Form */}
            <section className="tly-card" style={{ padding: '22px 20px' }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '10px', color: 'var(--ink)' }}>
                Enviar una nueva duda
              </h2>

              <div
                style={{
                  background: 'var(--primary-soft)',
                  border: '1px solid var(--primary-border)',
                  borderRadius: '9px',
                  padding: '10px 13px',
                  marginBottom: '14px',
                  fontSize: '.8rem',
                  color: 'var(--primary-hover)',
                  lineHeight: 1.55,
                }}
              >
                Aviso al escribir: no incluyas nombres reales, cédula, notas reales ni datos de salud. En esta versión beta tu consulta es atendida por un docente de prueba y no se envía a servicios de IA.
              </div>

              {studentErr && (
                <p style={{ marginBottom: '12px', color: 'var(--danger)', fontSize: '.84rem', fontWeight: 500 }}>{studentErr}</p>
              )}
              {studentMsg && (
                <p style={{ marginBottom: '12px', color: 'var(--success)', fontSize: '.84rem', fontWeight: 600 }}>{studentMsg}</p>
              )}

              <form onSubmit={handleCreateDoubt} style={{ display: 'grid', gap: '14px' }}>
                <div>
                  <label htmlFor="doubt-subject" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Materia
                  </label>
                  <select
                    id="doubt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="tly-input"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="doubt-question" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    ¿En qué paso te quedaste bloqueado?
                  </label>
                  <textarea
                    id="doubt-question"
                    rows={3}
                    placeholder="Ejemplo: En la ecuación 2x + 5 = 17, ¿por qué el 5 pasa restando al otro lado?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="tly-input"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label htmlFor="doubt-image" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Foto del cuaderno o ejercicio (opcional)
                  </label>
                  <input
                    ref={imageInputRef}
                    id="doubt-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    style={{ fontSize: '.84rem', color: 'var(--ink-muted)', maxWidth: '100%' }}
                  />
                  {imageDataUrl && (
                    <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <img
                        src={imageDataUrl}
                        alt="Vista previa del ejercicio"
                        style={{ maxHeight: '110px', borderRadius: '8px', border: '1px solid var(--border)' }}
                      />
                      <button
                        type="button"
                        onClick={clearSelectedImage}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '7px',
                          border: '1px solid var(--danger-border)',
                          background: 'var(--danger-soft)',
                          color: 'var(--danger)',
                          fontSize: '.77rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Quitar foto
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingDoubt}
                  className="tly-btn-primary"
                  style={{ padding: '12px 20px', fontSize: '.93rem', opacity: isSubmittingDoubt ? 0.7 : 1 }}
                >
                  {isSubmittingDoubt ? 'Enviando duda...' : 'Enviar duda al tutor'}
                </button>
              </form>
            </section>

            {/* Student Doubt History */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--ink)' }}>
                  Mis dudas ({myDoubts.length})
                </h2>
                <button
                  type="button"
                  disabled={isRefreshing}
                  onClick={refreshDoubts}
                  className="tly-btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '.78rem', opacity: isRefreshing ? 0.65 : 1 }}
                >
                  {isRefreshing ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>

              {myDoubts.length === 0 ? (
                <div className="tly-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '.88rem' }}>
                  Aún no has enviado dudas. Escribe una arriba para probar el flujo completo.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {myDoubts.map((d) => (
                    <article key={d.id} className="tly-card" style={{ padding: '18px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                          {d.subject} · {formatDate(d.createdAt)}
                        </span>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background: d.status === 'resuelta' ? 'var(--success-soft)' : 'var(--accent-soft)',
                            color: d.status === 'resuelta' ? 'var(--success)' : 'var(--accent-ink)',
                            border: d.status === 'resuelta' ? '1px solid var(--success-border)' : '1px solid var(--accent-border)',
                          }}
                        >
                          {d.status === 'resuelta' ? 'Resuelta' : 'Pendiente de tutor'}
                        </span>
                      </div>

                      <p style={{ fontSize: '.93rem', color: 'var(--ink)', lineHeight: 1.65, marginBottom: '10px' }}>
                        {d.question}
                      </p>

                      {d.imageDataUrl && (
                        <img
                          src={d.imageDataUrl}
                          alt="Adjunto de la duda"
                          style={{ maxWidth: '100%', maxHeight: '220px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '12px' }}
                        />
                      )}

                      {d.status === 'resuelta' && (
                        <div
                          style={{
                            marginTop: '10px',
                            background: 'var(--success-soft)',
                            border: '1px solid var(--success-border)',
                            borderRadius: '10px',
                            padding: '14px 16px',
                          }}
                        >
                          <p style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--success)', marginBottom: '8px' }}>
                            Explicación de {d.tutorName} ({formatDate(d.resolvedAt)})
                          </p>

                          {d.audioDataUrl && (
                            <audio controls src={d.audioDataUrl} style={{ width: '100%', marginBottom: '10px' }} />
                          )}

                          {d.tutorReplyText && (
                            <p style={{ fontSize: '.9rem', color: 'var(--ink)', lineHeight: 1.65, marginBottom: '10px' }}>
                              {d.tutorReplyText}
                            </p>
                          )}

                          {'speechSynthesis' in window && d.tutorReplyText && (
                            <button
                              type="button"
                              onClick={() => toggleSpeakText(d.id, d.tutorReplyText)}
                              style={{
                                padding: '7px 12px',
                                borderRadius: '7px',
                                border: '1px solid var(--success-border)',
                                background: '#FFFFFF',
                                color: 'var(--success)',
                                fontSize: '.79rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                              }}
                            >
                              {speakingId === d.id ? 'Detener lectura en voz' : 'Escuchar explicación en voz'}
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* ════════════════════════ DOCENTE / TUTOR VIEW ════════════════════════ */
          <div style={{ display: 'grid', gap: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink)' }}>
                Bandeja de consultas estudiantiles
              </h2>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                {[
                  { id: 'pendiente', label: 'Pendientes' },
                  { id: 'resuelta', label: 'Resueltas' },
                  { id: 'todas', label: 'Todas' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: filter === tab.id ? '1px solid var(--primary)' : '1px solid var(--border-strong)',
                      background: filter === tab.id ? 'var(--primary-soft)' : 'var(--surface)',
                      color: filter === tab.id ? 'var(--primary)' : 'var(--ink-muted)',
                      fontSize: '.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isRefreshing}
                  onClick={refreshDoubts}
                  className="tly-btn-secondary"
                  style={{ padding: '7px 12px', fontSize: '.78rem', opacity: isRefreshing ? 0.65 : 1 }}
                >
                  {isRefreshing ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>
            </div>

            {tutorMsg && (
              <div
                style={{
                  background: 'var(--success-soft)',
                  border: '1px solid var(--success-border)',
                  borderRadius: '9px',
                  padding: '10px 14px',
                  fontSize: '.85rem',
                  color: 'var(--success)',
                  fontWeight: 600,
                }}
              >
                {tutorMsg}
              </div>
            )}

            {filteredTutorDoubts.length === 0 ? (
              <div className="tly-card" style={{ padding: '28px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '.88rem' }}>
                No hay dudas en esta categoría por ahora.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                {filteredTutorDoubts.map((d) => {
                  const isReplying = activeDoubtId === d.id;
                  return (
                    <article key={d.id} className="tly-card" style={{ padding: '18px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        <div style={{ fontSize: '.81rem', color: 'var(--ink-muted)' }}>
                          <strong style={{ color: 'var(--primary)' }}>{d.subject}</strong> · {d.authorName} ({d.authorCourse}) · {formatDate(d.createdAt)}
                        </div>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background: d.status === 'resuelta' ? 'var(--success-soft)' : 'var(--accent-soft)',
                            color: d.status === 'resuelta' ? 'var(--success)' : 'var(--accent-ink)',
                            border: d.status === 'resuelta' ? '1px solid var(--success-border)' : '1px solid var(--accent-border)',
                          }}
                        >
                          {d.status === 'resuelta' ? 'Resuelta' : 'Pendiente'}
                        </span>
                      </div>

                      <p style={{ fontSize: '.94rem', color: 'var(--ink)', lineHeight: 1.65, marginBottom: '12px' }}>
                        {d.question}
                      </p>

                      {d.imageDataUrl && (
                        <img
                          src={d.imageDataUrl}
                          alt="Imagen enviada por estudiante"
                          style={{ maxWidth: '100%', maxHeight: '240px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '12px' }}
                        />
                      )}

                      {d.status === 'resuelta' && !isReplying && (
                        <div
                          style={{
                            background: 'var(--success-soft)',
                            border: '1px solid var(--success-border)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            marginBottom: '10px',
                          }}
                        >
                          <p style={{ fontSize: '.76rem', fontWeight: 700, color: 'var(--success)', marginBottom: '6px' }}>
                            Respondida por {d.tutorName}
                          </p>
                          {d.audioDataUrl && (
                            <audio controls src={d.audioDataUrl} style={{ width: '100%', marginBottom: '8px' }} />
                          )}
                          {d.tutorReplyText && (
                            <p style={{ fontSize: '.88rem', color: 'var(--ink)', lineHeight: 1.6 }}>
                              {d.tutorReplyText}
                            </p>
                          )}
                        </div>
                      )}

                      {!isReplying ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (isRecording) stopRecording();
                            setActiveDoubtId(d.id);
                            setReplyText(d.tutorReplyText || '');
                            setAudioBlob(null);
                            setExistingAudioPath(d.audioPath || '');
                            setAudioDataUrl(d.audioDataUrl || '');
                            setAudioDuration(d.audioDurationSec || 0);
                            setTutorErr('');
                            setTutorMsg('');
                          }}
                          className="tly-btn-primary"
                          style={{ padding: '9px 16px', fontSize: '.84rem' }}
                        >
                          {d.status === 'resuelta' ? 'Editar explicación' : 'Responder con audio o texto'}
                        </button>
                      ) : (
                        <form
                          onSubmit={(e) => handleResolveDoubt(e, d.id)}
                          style={{
                            marginTop: '10px',
                            padding: '16px',
                            background: 'var(--surface-soft)',
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            display: 'grid',
                            gap: '12px',
                          }}
                        >
                          <div
                            style={{
                              background: 'var(--primary-soft)',
                              border: '1px solid var(--primary-border)',
                              borderRadius: '8px',
                              padding: '9px 11px',
                              fontSize: '.78rem',
                              color: 'var(--primary-hover)',
                              lineHeight: 1.5,
                            }}
                          >
                            Aviso al escribir: no incluyas datos personales ni información sensible. Esta explicación no se envía a servicios externos de IA.
                          </div>

                          {tutorErr && <p style={{ color: 'var(--danger)', fontSize: '.83rem', fontWeight: 500 }}>{tutorErr}</p>}

                          {/* Audio recording controls */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            {!isRecording ? (
                              <button
                                type="button"
                                onClick={startRecording}
                                className="tly-btn-secondary"
                                style={{
                                  padding: '8px 14px',
                                  fontSize: '.82rem',
                                  borderColor: 'var(--primary)',
                                  color: 'var(--primary)',
                                }}
                              >
                                Grabar audio corto (micrófono)
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={stopRecording}
                                style={{
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  border: 'none',
                                  background: 'var(--danger)',
                                  color: '#fff',
                                  fontSize: '.82rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  fontFamily: "'Inter', sans-serif",
                                }}
                              >
                                Detener grabación ({recordSeconds}s)
                              </button>
                            )}

                            <label style={{ fontSize: '.79rem', color: 'var(--ink-muted)', cursor: 'pointer' }}>
                              o subir audio:{' '}
                              <input
                                ref={audioInputRef}
                                type="file"
                                accept="audio/*"
                                onChange={handleAudioUpload}
                                style={{ fontSize: '.77rem' }}
                              />
                            </label>
                          </div>

                          {audioDataUrl && (
                            <div style={{ display: 'grid', gap: '6px' }}>
                              <audio controls src={audioDataUrl} style={{ width: '100%' }} />
                              <button
                                type="button"
                                onClick={clearSelectedAudio}
                                style={{
                                  justifySelf: 'start',
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--danger-border)',
                                  background: 'var(--danger-soft)',
                                  color: 'var(--danger)',
                                  fontSize: '.75rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Quitar audio
                              </button>
                            </div>
                          )}

                          <div>
                            <label htmlFor={`reply-${d.id}`} style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                              Resumen o guía paso a paso
                            </label>
                            <textarea
                              id={`reply-${d.id}`}
                              rows={3}
                              placeholder="Explica el porqué del primer paso para que el estudiante pueda continuar..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              className="tly-input"
                              style={{ resize: 'vertical' }}
                            />
                          </div>

                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="submit"
                              disabled={isSubmittingReply}
                              style={{
                                padding: '9px 18px',
                                borderRadius: '8px',
                                border: 'none',
                                background: 'var(--success)',
                                color: '#fff',
                                fontSize: '.85rem',
                                fontWeight: 700,
                                cursor: isSubmittingReply ? 'wait' : 'pointer',
                                opacity: isSubmittingReply ? 0.7 : 1,
                                fontFamily: "'Inter', sans-serif",
                              }}
                            >
                              {isSubmittingReply ? 'Enviando...' : 'Enviar explicación'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (isRecording) stopRecording();
                                setActiveDoubtId(null);
                              }}
                              className="tly-btn-secondary"
                              style={{ padding: '9px 14px', fontSize: '.85rem' }}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div style={{ marginTop: '36px', textAlign: 'center', fontSize: '.78rem', color: 'var(--ink-muted)' }}>
          <Link to="/acerca" className="tly-foot-a" style={{ textDecoration: 'underline' }}>Acerca de TUTLY</Link>
          {' · '}
          <Link to="/privacidad" className="tly-foot-a" style={{ textDecoration: 'underline' }}>Política de Privacidad</Link>
          {' · '}
          <Link to="/terminos" className="tly-foot-a" style={{ textDecoration: 'underline' }}>Términos y Condiciones</Link>
        </div>
      </main>
    </div>
  );
}
