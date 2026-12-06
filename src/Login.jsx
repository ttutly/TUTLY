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

/* ─── GLOBAL STYLES ──────────────────────────────────────────────────────── */
if (!document.getElementById('tutly-login-styles')) {
  const s = document.createElement('style');
  s.id = 'tutly-login-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0a0a0a; font-family: 'Inter', system-ui, sans-serif; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .l-card { animation: fadeUp .5s cubic-bezier(.22,1,.36,1) both; }

    .l-input {
      width: 100%; padding: 12px 14px;
      background: #0f0f0f; border: 1px solid #2a2a2a;
      border-radius: 9px; color: #e5e5e5;
      font-size: .92rem; font-family: 'Inter', sans-serif;
      transition: border-color .18s ease, box-shadow .18s ease;
      outline: none;
    }
    .l-input::placeholder { color: #555; }
    .l-input:focus {
      border-color: #2F5BEA;
      box-shadow: 0 0 0 3px rgba(47,91,234,.18);
    }

    .l-btn-primary {
      width: 100%; padding: 13px;
      background: linear-gradient(135deg, #2F5BEA, #7c3aed);
      color: #fff; font-weight: 700; font-size: .93rem;
      border: none; border-radius: 9px; cursor: pointer;
      font-family: 'Inter', sans-serif; letter-spacing: .02em;
      transition: opacity .18s ease, transform .18s ease;
      box-shadow: 0 4px 20px rgba(47,91,234,.28);
    }
    .l-btn-primary:hover:not(:disabled) { opacity: .9; transform: translateY(-1px); }
    .l-btn-primary:disabled { opacity: .45; cursor: not-allowed; }

    .l-demo-btn {
      width: 100%;
      text-align: left;
      padding: 11px 14px;
      background: #121212;
      border: 1px solid #2a2a2a;
      border-radius: 10px;
      color: #e5e5e5;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: border-color .18s ease, background .18s ease;
    }
    .l-demo-btn:hover { border-color: #2F5BEA; background: #161824; }

    @media (max-width: 480px) {
      .l-card-wrap { padding: 22px 16px !important; }
    }
  `;
  document.head.appendChild(s);
}

export default function Login({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modeFromQuery = searchParams.get('modo') === 'registro' ? 'register' : initialMode;

  const [mode, setMode] = useState(modeFromQuery);
  const [infoMsg, setInfoMsg] = useState(
    searchParams.get('deleted') === '1'
      ? 'Tu cuenta y todos tus datos han sido eliminados de la aplicación.'
      : ''
  );
  const [errorMsg, setErrorMsg] = useState('');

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
    if (getSessionUser()) {
      navigate('/panel', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    setMode(modeFromQuery);
  }, [modeFromQuery]);

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const res = loginWithCredentials(email, password);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    navigate('/panel');
  };

  const handleQuickDemo = (demoEmail) => {
    setErrorMsg('');
    setInfoMsg('');
    const res = loginQuickDemo(demoEmail);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    navigate('/panel');
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const res = registerUser({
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
    navigate('/panel');
  };

  const handleResetDemo = () => {
    resetDemoData();
    setErrorMsg('');
    setInfoMsg('Se restauraron los 3 usuarios de prueba (prueba1, prueba2 y prueba3) y sus consultas iniciales.');
  };

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', color: '#e5e5e5', fontFamily: "'Inter', sans-serif" }}>
      <Navbar />

      <main style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'clamp(28px, 5vw, 56px) 16px 56px',
      }}>
        <div className="l-card" style={{ width: '100%', maxWidth: '480px' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#fbbf24',
              fontSize: '.68rem',
              fontWeight: 700,
              letterSpacing: '.08em',
              textTransform: 'uppercase',
              marginBottom: '12px',
            }}>
              Versión beta · Acceso de prueba
            </span>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '6px' }}>
              {mode === 'login' ? 'Iniciar Sesión en TUTLY' : 'Crear Cuenta en TUTLY'}
            </h1>
            <p style={{ fontSize: '.85rem', color: '#a3a3a3' }}>
              {mode === 'login'
                ? 'Ingresa con una cuenta de prueba precargada o con tu correo.'
                : 'Solicitamos únicamente los datos indispensables para tu tutoría.'}
            </p>
          </div>

          {/* Mode tabs */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            background: '#141414',
            padding: '5px',
            borderRadius: '11px',
            border: '1px solid #262626',
            marginBottom: '16px',
          }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              style={{
                padding: '10px',
                borderRadius: '8px',
                border: 'none',
                background: mode === 'login' ? '#242424' : 'transparent',
                color: mode === 'login' ? '#fff' : '#888',
                fontWeight: 700,
                fontSize: '.85rem',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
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
                border: 'none',
                background: mode === 'register' ? '#242424' : 'transparent',
                color: mode === 'register' ? '#fff' : '#888',
                fontWeight: 700,
                fontSize: '.85rem',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Registrarse
            </button>
          </div>

          {/* Card */}
          <div className="l-card-wrap" style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '26px 24px',
          }}>
            {infoMsg && (
              <div style={{
                background: 'rgba(34,197,94,.1)',
                border: '1px solid rgba(34,197,94,.3)',
                borderRadius: '8px',
                padding: '11px 14px',
                marginBottom: '16px',
                fontSize: '.84rem',
                color: '#86efac',
                lineHeight: 1.5,
              }}>
                {infoMsg}
              </div>
            )}

            {errorMsg && (
              <div style={{
                background: 'rgba(239,68,68,.09)',
                border: '1px solid rgba(239,68,68,.3)',
                borderRadius: '8px',
                padding: '11px 14px',
                marginBottom: '16px',
                fontSize: '.84rem',
                color: '#fca5a5',
                lineHeight: 1.5,
              }}>
                {errorMsg}
              </div>
            )}

            {mode === 'login' ? (
              <>
                {/* Quick Demo Accounts */}
                <div style={{ marginBottom: '22px' }}>
                  <p style={{
                    fontSize: '.74rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '.1em',
                    color: '#6090ff',
                    marginBottom: '8px',
                  }}>
                    Usuarios de prueba precargados (1 clic)
                  </p>
                  <p style={{ fontSize: '.79rem', color: '#a3a3a3', marginBottom: '10px', lineHeight: 1.5 }}>
                    Usa cualquiera de estas cuentas ficticias para probar sin ingresar datos reales:
                  </p>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {SEED_USERS.map((u, idx) => (
                      <button
                        key={u.id}
                        type="button"
                        className="l-demo-btn"
                        onClick={() => handleQuickDemo(u.email)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '.86rem' }}>
                            prueba{idx + 1}: {u.name}
                          </span>
                          <span style={{
                            fontSize: '.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: u.role === 'docente' ? 'rgba(124,58,237,.2)' : 'rgba(47,91,234,.2)',
                            color: u.role === 'docente' ? '#c4b5fd' : '#93c5fd',
                            textTransform: 'uppercase',
                          }}>
                            {u.role}
                          </span>
                        </div>
                        <p style={{ fontSize: '.76rem', color: '#888', marginTop: '3px' }}>
                          {u.role === 'docente' ? `Materia: ${u.subject}` : `Curso: ${u.course}`} · {u.email}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '18px 0', color: '#666', fontSize: '.75rem' }}>
                  <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
                  o ingresa con correo
                  <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
                </div>

                <form onSubmit={handleLogin} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <label htmlFor="login-email" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                      Correo electrónico
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="prueba1@ejemplo.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (errorMsg) setErrorMsg(''); }}
                      className="l-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="login-password" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                      Contraseña
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="Prueba123!"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); if (errorMsg) setErrorMsg(''); }}
                      className="l-input"
                    />
                  </div>

                  <button type="submit" className="l-btn-primary">
                    Iniciar Sesión
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  style={{
                    marginTop: '14px',
                    width: '100%',
                    padding: '9px',
                    background: 'transparent',
                    border: '1px dashed #333',
                    borderRadius: '8px',
                    color: '#888',
                    fontSize: '.76rem',
                    cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  Restaurar datos y cuentas de prueba
                </button>
              </>
            ) : (
              <form onSubmit={handleRegister} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{
                  background: 'rgba(47,91,234,.08)',
                  border: '1px solid rgba(47,91,234,.25)',
                  borderRadius: '9px',
                  padding: '10px 12px',
                  fontSize: '.78rem',
                  color: '#bfdbfe',
                  lineHeight: 1.5,
                }}>
                  No ingreses cédula, dirección, teléfono, notas reales, datos de salud ni ubicación. Puedes usar un alias ficticio.
                </div>

                {/* Role */}
                <div>
                  <span style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Tipo de cuenta <span style={{ color: '#666', fontWeight: 400 }}>(define tu panel)</span>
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
                          border: regRole === opt.value ? '1px solid #2F5BEA' : '1px solid #2a2a2a',
                          background: regRole === opt.value ? 'rgba(47,91,234,.16)' : '#101010',
                          color: regRole === opt.value ? '#e5e5e5' : '#888',
                          fontSize: '.84rem',
                          fontWeight: 600,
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
                  <label htmlFor="reg-name" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Nombre o alias <span style={{ color: '#666', fontWeight: 400 }}>(para identificarte en la consulta)</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder={regRole === 'estudiante' ? 'Ej. Estudiante Cuatro' : 'Ej. Docente Demo'}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="l-input"
                  />
                </div>

                {/* Course or Subject */}
                {regRole === 'estudiante' ? (
                  <div>
                    <label htmlFor="reg-course" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                      Curso y paralelo <span style={{ color: '#666', fontWeight: 400 }}>(para ubicar el nivel de la duda)</span>
                    </label>
                    <input
                      id="reg-course"
                      type="text"
                      placeholder="Ej. 2.º BGU, paralelo A"
                      value={regCourse}
                      onChange={(e) => setRegCourse(e.target.value)}
                      className="l-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="reg-subject" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                      Materia principal <span style={{ color: '#666', fontWeight: 400 }}>(para filtrar dudas)</span>
                    </label>
                    <input
                      id="reg-subject"
                      type="text"
                      placeholder="Ej. Matemáticas"
                      value={regSubject}
                      onChange={(e) => setRegSubject(e.target.value)}
                      className="l-input"
                    />
                  </div>
                )}

                {/* Email */}
                <div>
                  <label htmlFor="reg-email" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Correo electrónico <span style={{ color: '#666', fontWeight: 400 }}>(para iniciar sesión)</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="prueba4@ejemplo.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="l-input"
                  />
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="reg-password" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: '#a3a3a3', marginBottom: '6px' }}>
                    Contraseña <span style={{ color: '#666', fontWeight: 400 }}>(mínimo 6 caracteres)</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="l-input"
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
                    background: '#121212',
                    border: '1px solid #2a2a2a',
                    cursor: 'pointer',
                    fontSize: '.83rem',
                    color: '#d4d4d4',
                    lineHeight: 1.5,
                  }}
                >
                  <input
                    id="reg-privacy"
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    style={{ marginTop: '3px', width: '16px', height: '16px', accentColor: '#2F5BEA', cursor: 'pointer' }}
                  />
                  <span>
                    Leí y acepto la{' '}
                    <Link
                      to="/privacidad"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#6090ff', textDecoration: 'underline', fontWeight: 600 }}
                    >
                      Política de Privacidad
                    </Link>
                  </span>
                </label>

                <button type="submit" className="l-btn-primary" disabled={!acceptedPrivacy}>
                  Crear cuenta y entrar
                </button>
              </form>
            )}
          </div>

          <p style={{ marginTop: '20px', fontSize: '.75rem', color: '#737373', textAlign: 'center', lineHeight: 1.6 }}>
            <Link to="/acerca" style={{ color: '#a3a3a3', textDecoration: 'underline' }}>Acerca de</Link>
            {' · '}
            <Link to="/privacidad" style={{ color: '#a3a3a3', textDecoration: 'underline' }}>Política de Privacidad</Link>
            {' · '}
            <a href={`mailto:${TEAM_EMAIL}`} style={{ color: '#a3a3a3', textDecoration: 'underline' }}>{TEAM_EMAIL}</a>
          </p>
        </div>
      </main>
    </div>
  );
}
