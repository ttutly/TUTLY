import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { PRIVACY_EMAIL, TEAM_EMAIL } from './data/demoStore';

if (!document.getElementById('tutly-priv-styles')) {
  const s = document.createElement('style');
  s.id = 'tutly-priv-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0a0a0a; font-family: 'Inter', system-ui, sans-serif; }
    .p-section { border: 1px solid #222; border-radius: 10px; padding: 24px 28px; background: #1a1a1a; transition: border-color .2s ease; }
    .p-section:hover { border-color: #333; }
    .p-back:hover { border-color: #2F5BEA !important; color: #e5e5e5 !important; }
    .p-back { transition: border-color .2s ease, color .2s ease; }
    @media (max-width: 480px) {
      .p-container { padding: 32px 16px !important; }
    }
  `;
  document.head.appendChild(s);
}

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
    title: 'Almacenamiento en el prototipo y seguridad',
    body: 'Esta versión beta funciona en modo demostrativo local en tu navegador mientras se habilita la base de datos con reglas de acceso. Todas las comunicaciones web se sirven bajo protocolo cifrado HTTPS.',
  },
  {
    title: 'Eliminación de cuenta y tus derechos',
    body: `Puedes eliminar tu cuenta y todos tus datos asociados en cualquier momento directamente desde el botón «Eliminar mi cuenta y mis datos» dentro de tu panel de usuario, o escribiendo al equipo a ${PRIVACY_EMAIL} / ${TEAM_EMAIL}.`,
  },
];

export default function Privacidad() {
  return (
    <div style={{ background: '#0a0a0a', color: '#e5e5e5', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <Navbar />

      <div className="p-container" style={{ padding: 'clamp(36px, 6vw, 72px) clamp(16px, 5vw, 40px)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>

          {/* Back */}
          <Link to="/" className="p-back" style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            padding: '8px 18px', marginBottom: '36px',
            border: '1px solid #333', borderRadius: '8px',
            color: '#a3a3a3', textDecoration: 'none',
            fontSize: '.84rem', fontWeight: 500,
          }}>
            &#8592; Volver al inicio
          </Link>

          {/* Header */}
          <div style={{ marginBottom: '40px' }}>
            <p style={{ fontSize: '.7rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: '#6090ff', marginBottom: '10px' }}>
              Documento legal · Versión beta
            </p>
            <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 800, color: '#e5e5e5', lineHeight: 1.2, marginBottom: '14px' }}>
              Política de Privacidad
            </h1>
            <p style={{ fontSize: '.84rem', color: '#737373' }}>
              Última actualización: diciembre de 2026 · Equipo TUTLY ({TEAM_EMAIL})
            </p>
          </div>

          {/* Intro highlight */}
          <div style={{
            background: 'rgba(47,91,234,.06)', border: '1px solid rgba(47,91,234,.18)',
            borderRadius: '12px', padding: '24px 28px', marginBottom: '28px',
          }}>
            <p style={{ fontSize: '.92rem', color: '#e5e5e5', lineHeight: 1.75 }}>
              En <strong style={{ color: '#7c9ef5' }}>TUTLY</strong> nos comprometemos a proteger la privacidad de estudiantes y docentes. Esta política detalla los datos mínimos que solicitamos, su finalidad y cómo puedes eliminar tu cuenta y tus datos en cualquier momento.
            </p>
          </div>

          {/* Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '48px' }}>
            {SECTIONS.map((sec, i) => (
              <div key={i} className="p-section">
                <h2 style={{
                  fontSize: '.93rem', fontWeight: 700, color: '#e5e5e5',
                  marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px',
                }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: '20px', height: '20px', borderRadius: '5px', flexShrink: 0,
                    background: 'linear-gradient(135deg, #2F5BEA, #7c3aed)',
                    fontSize: '.65rem', fontWeight: 800, color: '#fff',
                  }}>
                    {i + 1}
                  </span>
                  {sec.title}
                </h2>
                <p style={{ fontSize: '.86rem', color: '#a3a3a3', lineHeight: 1.75 }}>
                  {sec.body}
                </p>
              </div>
            ))}
          </div>

          {/* Quick action to delete account or register */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '40px' }}>
            <Link to="/panel" style={{
              padding: '10px 18px', borderRadius: '8px',
              border: '1px solid rgba(239,68,68,.35)', color: '#fca5a5',
              textDecoration: 'none', fontSize: '.84rem', fontWeight: 600,
            }}>
              Ir al panel para eliminar cuenta y datos
            </Link>
            <Link to="/acerca" style={{
              padding: '10px 18px', borderRadius: '8px',
              border: '1px solid #333', color: '#a3a3a3',
              textDecoration: 'none', fontSize: '.84rem', fontWeight: 500,
            }}>
              Acerca del proyecto
            </Link>
          </div>

          {/* Footer */}
          <div style={{ borderTop: '1px solid #1f1f1f', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <p style={{ fontSize: '.76rem', color: '#737373' }}>
              © {new Date().getFullYear()} TUTLY · Prototipo académico estudiantil
            </p>
            <a href={`mailto:${TEAM_EMAIL}`} style={{ fontSize: '.76rem', color: '#6090ff', textDecoration: 'none' }}>
              {TEAM_EMAIL}
            </a>
          </div>

        </div>
      </div>
    </div>
  );
}
