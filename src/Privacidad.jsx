import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { TEAM_EMAIL } from './data/demoStore';

const SECTIONS = [
  {
    title: 'Información indispensable que recopilamos',
    body: 'Solo solicitamos los datos mínimos para operar la tutoría: nombre o alias (para identificarte en las consultas), rol (estudiante o docente), curso/paralelo o materia (para ubicar el nivel de la duda) y correo electrónico con contraseña (para acceder y gestionar tu cuenta). No pedimos número de cédula, dirección domiciliaria, teléfono, calificaciones reales, datos de salud ni ubicación en vivo.',
  },
  {
    title: 'Protección de menores de edad',
    body: 'TUTLY está diseñado como apoyo académico para estudiantes. En esta versión beta trabajamos con cuentas ficticias de prueba para evitar el ingreso de datos personales reales de menores. Nunca vendemos, alquilamos ni usamos información de usuarios con fines publicitarios.',
  },
  {
    title: 'Contenido de dudas, imágenes y audios',
    body: 'Las preguntas, fotografías de ejercicios y grabaciones de audio que subas se utilizan exclusivamente para responder tu consulta académica. Recomendamos no incluir nombres propios, cédulas ni información sensible en los textos o imágenes.',
  },
  {
    title: 'Sin envío automático a servicios de IA',
    body: 'En este prototipo en versión beta, las dudas escritas por los estudiantes son atendidas por el rol docente/tutor dentro de la plataforma y no se envían a servicios externos de inteligencia artificial.',
  },
  {
    title: 'Seguridad y confidencialidad',
    body: 'Todas las comunicaciones web se sirven bajo protocolo cifrado HTTPS y las reglas de acceso restringen los datos según el usuario autenticado.',
  },
  {
    title: 'Eliminación de cuenta y tus derechos',
    body: `Puedes eliminar tu cuenta y todos tus datos asociados en cualquier momento directamente desde el botón «Eliminar mi cuenta y mis datos» dentro de tu panel de usuario, o escribiendo al equipo a ${TEAM_EMAIL}.`,
  },
];

export default function Privacidad() {
  return (
    <div style={{ background: 'var(--bg-paper)', color: 'var(--ink)', minHeight: '100vh' }}>
      <Navbar />

      <div style={{ padding: 'clamp(36px, 6vw, 68px) clamp(16px, 5vw, 40px)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>

          <Link
            to="/"
            className="tly-btn-secondary"
            style={{ padding: '8px 16px', marginBottom: '32px', fontSize: '.84rem' }}
          >
            &#8592; Volver al inicio
          </Link>

          <div style={{ marginBottom: '34px' }}>
            <p style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '8px' }}>
              Documento legal · Versión beta
            </p>
            <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 800, color: 'var(--ink)', lineHeight: 1.2, marginBottom: '12px' }}>
              Política de Privacidad
            </h1>
            <p style={{ fontSize: '.85rem', color: 'var(--ink-muted)' }}>
              Última actualización: diciembre de 2026 · Equipo TUTLY ({TEAM_EMAIL})
            </p>
          </div>

          <div
            style={{
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
              borderRadius: '12px',
              padding: '20px 24px',
              marginBottom: '24px',
            }}
          >
            <p style={{ fontSize: '.93rem', color: 'var(--ink)', lineHeight: 1.75 }}>
              En <strong style={{ color: 'var(--primary)' }}>TUTLY</strong> nos comprometemos a proteger la privacidad de estudiantes y docentes. Esta política detalla los datos mínimos que solicitamos, su finalidad y cómo puedes eliminar tu cuenta y tus datos en cualquier momento.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
            {SECTIONS.map((sec, i) => (
              <div key={i} className="tly-card" style={{ padding: '20px 24px' }}>
                <h2
                  style={{
                    fontSize: '.96rem',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      flexShrink: 0,
                      background: 'var(--primary)',
                      fontSize: '.72rem',
                      fontWeight: 800,
                      color: '#FFFFFF',
                    }}
                  >
                    {i + 1}
                  </span>
                  {sec.title}
                </h2>
                <p style={{ fontSize: '.88rem', color: 'var(--ink-muted)', lineHeight: 1.75 }}>
                  {sec.body}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '36px' }}>
            <Link
              to="/panel"
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                background: 'var(--danger-soft)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger)',
                textDecoration: 'none',
                fontSize: '.84rem',
                fontWeight: 700,
              }}
            >
              Ir al panel para eliminar cuenta y datos
            </Link>
            <Link to="/acerca" className="tly-btn-secondary" style={{ padding: '10px 18px', fontSize: '.84rem' }}>
              Acerca del proyecto
            </Link>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '22px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <p style={{ fontSize: '.78rem', color: 'var(--ink-muted)' }}>
              © {new Date().getFullYear()} TUTLY · Prototipo académico estudiantil
            </p>
            <a href={`mailto:${TEAM_EMAIL}`} style={{ fontSize: '.78rem', color: 'var(--primary)', textDecoration: 'underline' }}>
              {TEAM_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
