import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import {
  createDoubt,
  deleteCurrentAccount,
  getDoubts,
  getSessionUser,
  resolveDoubt,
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

// Reduce image weight so Android mobile photos upload fast and fit comfortably in local storage.
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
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
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo procesar el audio.'));
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

export default function Panel() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getSessionUser());
  const [doubts, setDoubts] = useState(() => getDoubts());

  // Student form state
  const [subject, setSubject] = useState('Matemáticas');
  const [question, setQuestion] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [studentMsg, setStudentMsg] = useState('');
  const [studentErr, setStudentErr] = useState('');

  // Teacher filter & active reply state
  const [filter, setFilter] = useState('pendiente');
  const [activeDoubtId, setActiveDoubtId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [audioDataUrl, setAudioDataUrl] = useState('');
  const [audioDuration, setAudioDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [tutorErr, setTutorErr] = useState('');
  const [tutorMsg, setTutorMsg] = useState('');

  // Delete account confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Speech synthesis playback state for text-to-voice demo
  const [speakingId, setSpeakingId] = useState(null);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    const current = getSessionUser();
    if (!current) {
      navigate('/login', { replace: true });
      return;
    }
    setUser(current);
    setDoubts(getDoubts());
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

  if (!user) return null;

  const refreshDoubts = () => setDoubts(getDoubts());

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStudentErr('');
    try {
      const compressed = await compressImageFile(file);
      setImageDataUrl(compressed);
    } catch (err) {
      setStudentErr(err.message || 'No se pudo procesar la foto.');
    }
  };

  const handleCreateDoubt = (e) => {
    e.preventDefault();
    setStudentErr('');
    setStudentMsg('');
    const res = createDoubt({
      user,
      subject,
      question,
      imageDataUrl,
    });
    if (!res.ok) {
      setStudentErr(res.error);
      return;
    }
    setQuestion('');
    setImageDataUrl('');
    setStudentMsg('¡Duda enviada! Ya aparece en tu lista para que un tutor la responda.');
    refreshDoubts();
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
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        try {
          const dataUrl = await blobToDataUrl(blob);
          setAudioDataUrl(dataUrl);
        } catch {
          setTutorErr('No se pudo guardar el audio grabado.');
        }
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      setAudioDataUrl('');
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          const next = prev + 1;
          setAudioDuration(next);
          if (next >= 60 && recorderRef.current && recorderRef.current.state === 'recording') {
            recorderRef.current.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
          }
          return next;
        });
      }, 1000);
    } catch {
      setTutorErr('No se concedió permiso al micrófono. Puedes escribir la explicación o subir un audio.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTutorErr('');
    if (file.size > 1_500_000) {
      setTutorErr('El audio supera 1.5 MB. Usa un clip corto para esta prueba.');
      return;
    }
    try {
      const dataUrl = await blobToDataUrl(file);
      setAudioDataUrl(dataUrl);
      setAudioDuration(0);
    } catch {
      setTutorErr('No se pudo cargar el archivo de audio.');
    }
  };

  const handleResolveDoubt = (e, doubtId) => {
    e.preventDefault();
    setTutorErr('');
    setTutorMsg('');
    const res = resolveDoubt(doubtId, {
      tutorName: user.name,
      tutorReplyText: replyText,
      audioDataUrl,
      audioDurationSec: audioDuration,
    });
    if (!res.ok) {
      setTutorErr(res.error);
      return;
    }
    setActiveDoubtId(null);
    setReplyText('');
    setAudioDataUrl('');
    setAudioDuration(0);
    setTutorMsg('Explicación enviada. El estudiante ya puede verla y escucharla.');
    refreshDoubts();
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

  const handleDeleteAccount = () => {
    deleteCurrentAccount();
    navigate('/login?deleted=1', { replace: true });
  };

  const myDoubts = doubts.filter((d) => d.authorId === user.id);
  const filteredTutorDoubts = doubts.filter((d) => (filter === 'todas' ? true : d.status === filter));

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e5e5e5', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Navbar />

      <main style={{ maxWidth: '940px', margin: '0 auto', padding: 'clamp(24px, 4vw, 48px) 16px 64px' }}>

        {/* User summary bar */}
        <section style={{
          background: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '14px',
          padding: '18px 20px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{user.name}</h1>
              <span style={{
                padding: '2px 9px',
                borderRadius: '999px',
                fontSize: '.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                background: user.role === 'docente' ? 'rgba(124,58,237,.2)' : 'rgba(47,91,234,.2)',
                color: user.role === 'docente' ? '#c4b5fd' : '#93c5fd',
              }}>
                {user.role === 'docente' ? 'Docente / Tutor' : 'Estudiante'}
              </span>
            </div>
            <p style={{ fontSize: '.82rem', color: '#a3a3a3' }}>
              {user.role === 'docente' ? `Materia: ${user.subject}` : `Curso: ${user.course}`} · {user.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm((v) => !v)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'rgba(239,68,68,.08)',
              border: '1px solid rgba(239,68,68,.35)',
              color: '#fca5a5',
              fontSize: '.78rem',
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
          <section style={{
            background: '#1f1010',
            border: '1px solid rgba(239,68,68,.45)',
            borderRadius: '12px',
            padding: '18px 20px',
            marginBottom: '20px',
          }}>
            <h2 style={{ fontSize: '.96rem', fontWeight: 700, color: '#fecaca', marginBottom: '6px' }}>
              ¿Seguro que deseas borrar tu cuenta y todos tus datos?
            </h2>
            <p style={{ fontSize: '.84rem', color: '#fca5a5', lineHeight: 1.6, marginBottom: '14px' }}>
              Esta acción eliminará tu perfil, tu sesión y todas las dudas o imágenes que hayas publicado en esta aplicación.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                onClick={handleDeleteAccount}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#fff',
                  fontSize: '.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Sí, eliminar mi cuenta y mis datos
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  background: 'transparent',
                  color: '#e5e5e5',
                  fontSize: '.82rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: "'Inter', sans-serif",
                }}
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
            <section style={{
              background: '#1a1a1a',
              border: '1px solid #333',
              borderRadius: '14px',
              padding: '22px 20px',
            }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '10px' }}>
                Enviar una nueva duda
              </h2>

              {/* Privacy & No-AI notice right where user writes */}
              <div style={{
                background: 'rgba(47,91,234,.08)',
                border: '1px solid rgba(47,91,234,.25)',
                borderRadius: '9px',
                padding: '10px 13px',
                marginBottom: '14px',
                fontSize: '.79rem',
                color: '#bfdbfe',
                lineHeight: 1.55,
              }}>
                Aviso al escribir: no incluyas nombres reales, cédula, notas reales ni datos de salud. En esta versión beta tu consulta es atendida por un tutor de prueba y no se envía a servicios de IA.
              </div>

              {studentErr && (
                <p style={{ marginBottom: '12px', color: '#fca5a5', fontSize: '.83rem' }}>{studentErr}</p>
              )}
              {studentMsg && (
                <p style={{ marginBottom: '12px', color: '#86efac', fontSize: '.83rem' }}>{studentMsg}</p>
              )}

              <form onSubmit={handleCreateDoubt} style={{ display: 'grid', gap: '14px' }}>
                <div>
                  <label htmlFor="doubt-subject" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Materia
                  </label>
                  <select
                    id="doubt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 12px',
                      background: '#0f0f0f',
                      border: '1px solid #2a2a2a',
                      borderRadius: '9px',
                      color: '#e5e5e5',
                      fontSize: '.9rem',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="doubt-question" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    ¿En qué paso te quedaste bloqueado?
                  </label>
                  <textarea
                    id="doubt-question"
                    rows={3}
                    placeholder="Ejemplo: En la ecuación 2x + 5 = 17, ¿por qué el 5 pasa restando al otro lado?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#0f0f0f',
                      border: '1px solid #2a2a2a',
                      borderRadius: '9px',
                      color: '#e5e5e5',
                      fontSize: '.9rem',
                      fontFamily: "'Inter', sans-serif",
                      resize: 'vertical',
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="doubt-image" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Foto del ejercicio (opcional)
                  </label>
                  <input
                    id="doubt-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    style={{ fontSize: '.82rem', color: '#a3a3a3', maxWidth: '100%' }}
                  />
                  {imageDataUrl && (
                    <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <img
                        src={imageDataUrl}
                        alt="Vista previa del ejercicio"
                        style={{ maxHeight: '110px', borderRadius: '8px', border: '1px solid #333' }}
                      />
                      <button
                        type="button"
                        onClick={() => setImageDataUrl('')}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '7px',
                          border: '1px solid #333',
                          background: 'transparent',
                          color: '#fca5a5',
                          fontSize: '.76rem',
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
                  style={{
                    padding: '12px 20px',
                    borderRadius: '9px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #2F5BEA 0%, #7c3aed 100%)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '.92rem',
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  Enviar duda al tutor
                </button>
              </form>
            </section>

            {/* Student Doubt History */}
            <section>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>
                Mis dudas ({myDoubts.length})
              </h2>

              {myDoubts.length === 0 ? (
                <div style={{
                  background: '#1a1a1a', border: '1px solid #333', borderRadius: '12px',
                  padding: '24px', textAlign: 'center', color: '#a3a3a3', fontSize: '.88rem',
                }}>
                  Aún no has enviado dudas. Escribe una arriba para probar el flujo completo.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {myDoubts.map((d) => (
                    <article
                      key={d.id}
                      style={{
                        background: '#1a1a1a',
                        border: '1px solid #333',
                        borderRadius: '12px',
                        padding: '18px 20px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span style={{ fontSize: '.78rem', fontWeight: 700, color: '#6090ff' }}>
                          {d.subject} · {formatDate(d.createdAt)}
                        </span>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '999px',
                          fontSize: '.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background: d.status === 'resuelta' ? 'rgba(34,197,94,.16)' : 'rgba(245,158,11,.15)',
                          color: d.status === 'resuelta' ? '#86efac' : '#fbbf24',
                        }}>
                          {d.status === 'resuelta' ? 'Resuelta' : 'Pendiente de tutor'}
                        </span>
                      </div>

                      <p style={{ fontSize: '.92rem', color: '#e5e5e5', lineHeight: 1.65, marginBottom: '10px' }}>
                        {d.question}
                      </p>

                      {d.imageDataUrl && (
                        <img
                          src={d.imageDataUrl}
                          alt="Adjunto de la duda"
                          style={{ maxWidth: '100%', maxHeight: '220px', borderRadius: '8px', border: '1px solid #2a2a2a', marginBottom: '12px' }}
                        />
                      )}

                      {d.status === 'resuelta' && (
                        <div style={{
                          marginTop: '10px',
                          background: '#101914',
                          border: '1px solid #1f4d2e',
                          borderRadius: '10px',
                          padding: '14px 16px',
                        }}>
                          <p style={{ fontSize: '.76rem', fontWeight: 700, color: '#86efac', marginBottom: '8px' }}>
                            Explicación de {d.tutorName} ({formatDate(d.resolvedAt)})
                          </p>

                          {d.audioDataUrl && (
                            <audio controls src={d.audioDataUrl} style={{ width: '100%', marginBottom: '10px' }} />
                          )}

                          {d.tutorReplyText && (
                            <p style={{ fontSize: '.88rem', color: '#e5e5e5', lineHeight: 1.65, marginBottom: '10px' }}>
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
                                border: '1px solid #2f6b43',
                                background: 'rgba(34,197,94,.12)',
                                color: '#86efac',
                                fontSize: '.78rem',
                                fontWeight: 600,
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
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                Bandeja de consultas estudiantiles
              </h2>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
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
                      padding: '7px 13px',
                      borderRadius: '8px',
                      border: filter === tab.id ? '1px solid #2F5BEA' : '1px solid #333',
                      background: filter === tab.id ? 'rgba(47,91,234,.18)' : '#141414',
                      color: filter === tab.id ? '#fff' : '#a3a3a3',
                      fontSize: '.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {tutorMsg && (
              <div style={{
                background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.3)',
                borderRadius: '9px', padding: '10px 14px', fontSize: '.84rem', color: '#86efac',
              }}>
                {tutorMsg}
              </div>
            )}

            {filteredTutorDoubts.length === 0 ? (
              <div style={{
                background: '#1a1a1a', border: '1px solid #333', borderRadius: '12px',
                padding: '28px', textAlign: 'center', color: '#a3a3a3', fontSize: '.88rem',
              }}>
                No hay dudas en esta categoría por ahora.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                {filteredTutorDoubts.map((d) => {
                  const isReplying = activeDoubtId === d.id;
                  return (
                    <article
                      key={d.id}
                      style={{
                        background: '#1a1a1a',
                        border: '1px solid #333',
                        borderRadius: '12px',
                        padding: '18px 20px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        <div style={{ fontSize: '.8rem', color: '#a3a3a3' }}>
                          <strong style={{ color: '#6090ff' }}>{d.subject}</strong> · {d.authorName} ({d.authorCourse}) · {formatDate(d.createdAt)}
                        </div>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '999px',
                          fontSize: '.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background: d.status === 'resuelta' ? 'rgba(34,197,94,.16)' : 'rgba(245,158,11,.15)',
                          color: d.status === 'resuelta' ? '#86efac' : '#fbbf24',
                        }}>
                          {d.status === 'resuelta' ? 'Resuelta' : 'Pendiente'}
                        </span>
                      </div>

                      <p style={{ fontSize: '.93rem', color: '#e5e5e5', lineHeight: 1.65, marginBottom: '12px' }}>
                        {d.question}
                      </p>

                      {d.imageDataUrl && (
                        <img
                          src={d.imageDataUrl}
                          alt="Imagen enviada por estudiante"
                          style={{ maxWidth: '100%', maxHeight: '240px', borderRadius: '8px', border: '1px solid #2a2a2a', marginBottom: '12px' }}
                        />
                      )}

                      {d.status === 'resuelta' && !isReplying && (
                        <div style={{
                          background: '#101914',
                          border: '1px solid #1f4d2e',
                          borderRadius: '10px',
                          padding: '12px 14px',
                          marginBottom: '10px',
                        }}>
                          <p style={{ fontSize: '.75rem', fontWeight: 700, color: '#86efac', marginBottom: '6px' }}>
                            Respondida por {d.tutorName}
                          </p>
                          {d.audioDataUrl && (
                            <audio controls src={d.audioDataUrl} style={{ width: '100%', marginBottom: '8px' }} />
                          )}
                          {d.tutorReplyText && (
                            <p style={{ fontSize: '.86rem', color: '#d4d4d4', lineHeight: 1.6 }}>
                              {d.tutorReplyText}
                            </p>
                          )}
                        </div>
                      )}

                      {!isReplying ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDoubtId(d.id);
                            setReplyText(d.tutorReplyText || '');
                            setAudioDataUrl(d.audioDataUrl || '');
                            setAudioDuration(d.audioDurationSec || 0);
                            setTutorErr('');
                            setTutorMsg('');
                          }}
                          style={{
                            padding: '9px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #2F5BEA 0%, #7c3aed 100%)',
                            color: '#fff',
                            fontSize: '.84rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: "'Inter', sans-serif",
                          }}
                        >
                          {d.status === 'resuelta' ? 'Editar explicación' : 'Responder con audio o texto'}
                        </button>
                      ) : (
                        <form
                          onSubmit={(e) => handleResolveDoubt(e, d.id)}
                          style={{
                            marginTop: '10px',
                            padding: '16px',
                            background: '#111',
                            border: '1px solid #2d2d2d',
                            borderRadius: '10px',
                            display: 'grid',
                            gap: '12px',
                          }}
                        >
                          <div style={{
                            background: 'rgba(47,91,234,.08)',
                            border: '1px solid rgba(47,91,234,.25)',
                            borderRadius: '8px',
                            padding: '9px 11px',
                            fontSize: '.77rem',
                            color: '#bfdbfe',
                            lineHeight: 1.5,
                          }}>
                            Aviso al escribir: no incluyas datos personales ni información sensible. Esta explicación no se envía a servicios externos de IA.
                          </div>

                          {tutorErr && <p style={{ color: '#fca5a5', fontSize: '.82rem' }}>{tutorErr}</p>}

                          {/* Audio recording controls */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            {!isRecording ? (
                              <button
                                type="button"
                                onClick={startRecording}
                                style={{
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  border: '1px solid #2F5BEA',
                                  background: 'rgba(47,91,234,.15)',
                                  color: '#93c5fd',
                                  fontSize: '.82rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  fontFamily: "'Inter', sans-serif",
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
                                  background: '#dc2626',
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

                            <label style={{ fontSize: '.78rem', color: '#a3a3a3', cursor: 'pointer' }}>
                              o subir audio:{' '}
                              <input type="file" accept="audio/*" onChange={handleAudioUpload} style={{ fontSize: '.76rem' }} />
                            </label>
                          </div>

                          {audioDataUrl && (
                            <div style={{ display: 'grid', gap: '6px' }}>
                              <audio controls src={audioDataUrl} style={{ width: '100%' }} />
                              <button
                                type="button"
                                onClick={() => { setAudioDataUrl(''); setAudioDuration(0); }}
                                style={{
                                  justifySelf: 'start',
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  border: '1px solid #333',
                                  background: 'transparent',
                                  color: '#fca5a5',
                                  fontSize: '.74rem',
                                  cursor: 'pointer',
                                }}
                              >
                                Quitar audio
                              </button>
                            </div>
                          )}

                          <div>
                            <label htmlFor={`reply-${d.id}`} style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                              Resumen o guía paso a paso
                            </label>
                            <textarea
                              id={`reply-${d.id}`}
                              rows={3}
                              placeholder="Explica el porqué del primer paso para que el estudiante pueda continuar..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '10px 12px',
                                background: '#0a0a0a',
                                border: '1px solid #2a2a2a',
                                borderRadius: '8px',
                                color: '#e5e5e5',
                                fontSize: '.88rem',
                                fontFamily: "'Inter', sans-serif",
                                resize: 'vertical',
                              }}
                            />
                          </div>

                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="submit"
                              style={{
                                padding: '9px 18px',
                                borderRadius: '8px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                                color: '#fff',
                                fontSize: '.84rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                              }}
                            >
                              Enviar explicación
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (isRecording) stopRecording();
                                setActiveDoubtId(null);
                              }}
                              style={{
                                padding: '9px 14px',
                                borderRadius: '8px',
                                border: '1px solid #333',
                                background: 'transparent',
                                color: '#a3a3a3',
                                fontSize: '.84rem',
                                cursor: 'pointer',
                                fontFamily: "'Inter', sans-serif",
                              }}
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

        <div style={{ marginTop: '36px', textAlign: 'center', fontSize: '.78rem', color: '#737373' }}>
          <Link to="/acerca" style={{ color: '#a3a3a3', textDecoration: 'underline' }}>Acerca de TUTLY</Link>
          {' · '}
          <Link to="/privacidad" style={{ color: '#a3a3a3', textDecoration: 'underline' }}>Política de Privacidad</Link>
          {' · '}
          <Link to="/terminos" style={{ color: '#a3a3a3', textDecoration: 'underline' }}>Términos y Condiciones</Link>
        </div>
      </main>
    </div>
  );
}
