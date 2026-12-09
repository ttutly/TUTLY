import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import {
  SEED_USERS,
  TEAM_EMAIL,
  getSessionUser,
  loginQuickDemo,
  loginWithCredentials,
  registerUser,
  resetDemoData,
} from './data/demoStore';
import { isSupabaseConfigured } from './lib/supabaseClient';

export default function Login({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modeFromQuery = searchParams.get('modo') === 'registro' ? 'register' : initialMode;

  const [mode, setMode] = useState(modeFromQuery);
  const [infoMsg, setInfoMsg] = useState(
    searchParams.get('deleted') === '1'
      ? 'Tu cuenta y sus datos han sido eliminados de la aplicación.'
      : ''
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields (minimal required only)
  const [regName, setRegName] = useState('');
  const [regRole, setRegRole] = useState('estudiante');
  const [regCourse, setRegCourse] = useState('');
  const [regSubject, setRegSubject] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  // Must start unchecked per requirement
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  useEffect(() => {
    let active = true;
    getSessionUser().then((current) => {
      if (active && current) {
        navigate('/panel', { replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    setMode(modeFromQuery);
  }, [modeFromQuery]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);
    try {
      const res = await loginWithCredentials(email, password);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      navigate('/panel');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async (demoEmail) => {
    if (isSubmitting) return;
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);
    try {
      const res = await loginQuickDemo(demoEmail);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      navigate('/panel');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setInfoMsg('');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (regEmail.trim() && !emailPattern.test(regEmail.trim())) {
      setErrorMsg('Ingresa un correo electrónico válido (por ejemplo: estudiante@ejemplo.com).');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await registerUser({
        name: regName,
        email: regEmail,
        password: regPassword,
        role: regRole,
        course: regCourse,
        subject: regSubject,
        acceptedPrivacy,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      if (res.needsEmailConfirmation) {
        setMode('login');
        setEmail(regEmail.trim().toLowerCase());
        setPassword('');
        setInfoMsg(
          '¡Cuenta creada! Revisa tu correo electrónico para confirmar tu cuenta y luego inicia sesión.'
        );
        return;
      }
      navigate('/panel');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDemo = async () => {
    if (isSubmitting) return;
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);
    try {
      const res = await resetDemoData();
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setInfoMsg('Se restauraron las consultas iniciales de prueba (prueba1, prueba2 y prueba3).');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-paper)', minHeight: '100vh', color: 'var(--ink)' }}>
      <Navbar />

      <main
        className="tly-grid-paper"
        style={{
          minHeight: 'calc(100vh - 60px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 'clamp(28px, 5vw, 52px) 16px 56px',
        }}
      >
        <div className="tly-up1" style={{ width: '100%', maxWidth: '480px' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '22px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '999px',
                background: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                color: 'var(--accent-ink)',
                fontSize: '.7rem',
                fontWeight: 700,
                letterSpacing: '.07em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              Versión beta · Espacio de estudio
            </span>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '6px', color: 'var(--ink)' }}>
              {mode === 'login' ? 'Iniciar Sesión en TUTLY' : 'Crear Cuenta en TUTLY'}
            </h1>
            <p style={{ fontSize: '.88rem', color: 'var(--ink-muted)' }}>
              {mode === 'login'
                ? 'Entra rápido con una cuenta de prueba o usa tu correo.'
                : 'Pedimos solo los datos indispensables para tu tutoría.'}
            </p>
          </div>

          {/* Mode tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              background: 'var(--bg-tinted)',
              padding: '5px',
              borderRadius: '11px',
              border: '1px solid var(--border)',
              marginBottom: '16px',
            }}
          >
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              style={{
                padding: '10px',
                borderRadius: '8px',
                border: mode === 'login' ? '1px solid var(--border)' : '1px solid transparent',
                background: mode === 'login' ? 'var(--surface)' : 'transparent',
                color: mode === 'login' ? 'var(--primary)' : 'var(--ink-muted)',
                fontWeight: 700,
                fontSize: '.86rem',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                boxShadow: mode === 'login' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              style={{
                padding: '10px',
                borderRadius: '8px',
                border: mode === 'register' ? '1px solid var(--border)' : '1px solid transparent',
                background: mode === 'register' ? 'var(--surface)' : 'transparent',
                color: mode === 'register' ? 'var(--primary)' : 'var(--ink-muted)',
                fontWeight: 700,
                fontSize: '.86rem',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                boxShadow: mode === 'register' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              Registrarse
            </button>
          </div>

          {/* Card */}
          <div className="tly-card" style={{ padding: 'clamp(20px, 4vw, 28px)' }}>
            {!isSupabaseConfigured && (
              <div
                style={{
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  borderRadius: '9px',
                  padding: '10px 13px',
                  marginBottom: '16px',
                  fontSize: '.82rem',
                  color: 'var(--accent-ink)',
                  lineHeight: 1.5,
                }}
              >
                Configuración pendiente en este entorno: agrega <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en <code>.env.local</code> (o en Vercel) para activar el acceso.
              </div>
            )}
            {infoMsg && (
              <div
                style={{
                  background: 'var(--success-soft)',
                  border: '1px solid var(--success-border)',
                  borderRadius: '9px',
                  padding: '11px 14px',
                  marginBottom: '16px',
                  fontSize: '.84rem',
                  color: 'var(--success)',
                  lineHeight: 1.5,
                  fontWeight: 500,
                }}
              >
                {infoMsg}
              </div>
            )}

            {errorMsg && (
              <div
                style={{
                  background: 'var(--danger-soft)',
                  border: '1px solid var(--danger-border)',
                  borderRadius: '9px',
                  padding: '11px 14px',
                  marginBottom: '16px',
                  fontSize: '.84rem',
                  color: 'var(--danger)',
                  lineHeight: 1.5,
                  fontWeight: 500,
                }}
              >
                {errorMsg}
              </div>
            )}

            {mode === 'login' ? (
              <>
                {/* Quick Demo Accounts */}
                <div style={{ marginBottom: '20px' }}>
                  <p
                    style={{
                      fontSize: '.74rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '.09em',
                      color: 'var(--primary)',
                      marginBottom: '6px',
                    }}
                  >
                    Usuarios de prueba precargados (1 clic)
                  </p>
                  <p style={{ fontSize: '.8rem', color: 'var(--ink-muted)', marginBottom: '10px', lineHeight: 1.5 }}>
                    Elige una cuenta ficticia para probar sin ingresar datos personales reales:
                  </p>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {SEED_USERS.map((u, idx) => (
                      <button
                        key={u.id}
                        type="button"
                        disabled={isSubmitting}
                        className="tly-demo-btn"
                        onClick={() => handleQuickDemo(u.email)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '.88rem', color: 'var(--ink)' }}>
                            prueba{idx + 1}: {u.name}
                          </span>
                          <span
                            style={{
                              fontSize: '.68rem',
                              fontWeight: 700,
                              padding: '2px 9px',
                              borderRadius: '999px',
                              background: u.role === 'docente' ? 'var(--accent-soft)' : 'var(--primary-soft)',
                              color: u.role === 'docente' ? 'var(--accent-ink)' : 'var(--primary)',
                              border: u.role === 'docente' ? '1px solid var(--accent-border)' : '1px solid var(--primary-border)',
                              textTransform: 'uppercase',
                            }}
                          >
                            {u.role}
                          </span>
                        </div>
                        <p style={{ fontSize: '.77rem', color: 'var(--ink-muted)', marginTop: '3px' }}>
                          {u.role === 'docente' ? `Materia: ${u.subject}` : `Curso: ${u.course}`} · {u.email}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '18px 0', color: 'var(--ink-faint)', fontSize: '.76rem' }}>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                  o ingresa con correo
                  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                </div>

                <form onSubmit={handleLogin} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label htmlFor="login-email" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                      Correo electrónico
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="prueba1@tutly.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (errorMsg) setErrorMsg(''); }}
                      className="tly-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="login-password" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                      Contraseña
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); if (errorMsg) setErrorMsg(''); }}
                      className="tly-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="tly-btn-primary"
                    style={{ width: '100%', padding: '12px', fontSize: '.94rem', opacity: isSubmitting ? 0.7 : 1 }}
                  >
                    {isSubmitting ? 'Ingresando...' : 'Iniciar Sesión'}
                  </button>
                </form>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleResetDemo}
                  style={{
                    marginTop: '14px',
                    width: '100%',
                    padding: '9px',
                    background: 'transparent',
                    border: '1px dashed var(--border-strong)',
                    borderRadius: '8px',
                    color: 'var(--ink-muted)',
                    fontSize: '.77rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  Restaurar datos y cuentas de prueba
                </button>
              </>
            ) : (
              <form onSubmit={handleRegister} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    background: 'var(--primary-soft)',
                    border: '1px solid var(--primary-border)',
                    borderRadius: '9px',
                    padding: '10px 12px',
                    fontSize: '.79rem',
                    color: 'var(--primary-hover)',
                    lineHeight: 1.5,
                  }}
                >
                  No ingreses cédula, dirección, teléfono, notas reales, datos de salud ni ubicación. Puedes usar un alias ficticio.
                </div>

                {/* Role */}
                <div>
                  <span style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Tipo de cuenta <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(define tu panel)</span>
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { value: 'estudiante', label: 'Estudiante' },
                      { value: 'docente', label: 'Docente / Tutor' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRegRole(opt.value)}
                        style={{
                          padding: '10px',
                          borderRadius: '8px',
                          border: regRole === opt.value ? '1px solid var(--primary)' : '1px solid var(--border-strong)',
                          background: regRole === opt.value ? 'var(--primary-soft)' : 'var(--surface)',
                          color: regRole === opt.value ? 'var(--primary)' : 'var(--ink-muted)',
                          fontSize: '.85rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name / Alias */}
                <div>
                  <label htmlFor="reg-name" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Nombre o alias <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(para identificarte en la consulta)</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder={regRole === 'estudiante' ? 'Ej. Estudiante Cuatro' : 'Ej. Docente Demo'}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="tly-input"
                  />
                </div>

                {/* Course or Subject */}
                {regRole === 'estudiante' ? (
                  <div>
                    <label htmlFor="reg-course" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                      Curso y paralelo <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(para ubicar el nivel de la duda)</span>
                    </label>
                    <input
                      id="reg-course"
                      type="text"
                      placeholder="Ej. 2.º BGU, paralelo A"
                      value={regCourse}
                      onChange={(e) => setRegCourse(e.target.value)}
                      className="tly-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="reg-subject" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                      Materia principal <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(para filtrar dudas)</span>
                    </label>
                    <input
                      id="reg-subject"
                      type="text"
                      placeholder="Ej. Matemáticas"
                      value={regSubject}
                      onChange={(e) => setRegSubject(e.target.value)}
                      className="tly-input"
                    />
                  </div>
                )}

                {/* Email */}
                <div>
                  <label htmlFor="reg-email" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Correo electrónico <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(para iniciar sesión)</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="prueba4@tutly.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="tly-input"
                  />
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="reg-password" style={{ display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    Contraseña <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>(mínimo 6 caracteres)</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="tly-input"
                  />
                </div>

                {/* Unchecked Privacy Checkbox */}
                <label
                  htmlFor="reg-privacy"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '11px 12px',
                    borderRadius: '9px',
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: '.84rem',
                    color: 'var(--ink)',
                    lineHeight: 1.5,
                  }}
                >
                  <input
                    id="reg-privacy"
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    style={{ marginTop: '3px', width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
                  <span>
                    Leí y acepto la{' '}
                    <Link
                      to="/privacidad"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary)', textDecoration: 'underline', fontWeight: 600 }}
                    >
                      Política de Privacidad
                    </Link>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="tly-btn-primary"
                  style={{ width: '100%', padding: '12px', fontSize: '.94rem', opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta y entrar'}
                </button>
              </form>
            )}
          </div>

          <p style={{ marginTop: '20px', fontSize: '.78rem', color: 'var(--ink-muted)', textAlign: 'center', lineHeight: 1.6 }}>
            <Link to="/acerca" className="tly-foot-a" style={{ textDecoration: 'underline' }}>Acerca de</Link>
            {' · '}
            <Link to="/privacidad" className="tly-foot-a" style={{ textDecoration: 'underline' }}>Política de Privacidad</Link>
            {' · '}
            <a href={`mailto:${TEAM_EMAIL}`} className="tly-foot-a" style={{ textDecoration: 'underline' }}>{TEAM_EMAIL}</a>
          </p>
        </div>
      </main>
    </div>
  );
}
