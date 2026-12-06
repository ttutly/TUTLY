import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { TEAM_EMAIL, PRIVACY_EMAIL } from './data/demoStore';

const MINIMAL_DATA = [
  {
    field: 'Nombre o alias',
    purpose: 'Identificar al estudiante o docente dentro de sus consultas sin exigir documentos de identidad.',
  },
  {
    field: 'Rol (Estudiante o Docente)',
    purpose: 'Mostrar la vista correspondiente: enviar dudas o responder explicaciones.',
  },
  {
    field: 'Curso y paralelo (estudiantes) / Materia (docentes)',
    purpose: 'Contextualizar el nivel académico de la pregunta y facilitar la asignación de la duda.',
  },
  {
    field: 'Correo electrónico y contraseña',
    purpose: 'Permitir el inicio de sesión y asociar la cuenta para poder gestionarla o eliminarla.',
  },
];

export default function Acerca() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0a0a',
        color: '#e5e5e5',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <Navbar />

      <main
        style={{
          maxWidth: '820px',
          margin: '0 auto',
          padding: 'clamp(36px, 6vw, 72px) clamp(16px, 5vw, 32px)',
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'rgba(245, 158, 11, 0.14)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#fbbf24',
              fontSize: '.72rem',
              fontWeight: 700,
              letterSpacing: '.1em',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            Versión beta · Prototipo académico
          </span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px' }}>
            Acerca de TUTLY
          </h1>
          <p style={{ color: '#a3a3a3', fontSize: '.94rem', lineHeight: 1.65 }}>
            Plataforma web de tutorías académicas asincrónicas diseñada para destrabar dudas puntuales en pocos minutos mediante explicaciones claras en audio y texto.
          </p>
        </div>

        {/* Declaración académica obligatoria */}
        <section
          style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '24px 26px',
            marginBottom: '18px',
          }}
        >
          <h2 style={{ fontSize: '.78rem', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#6090ff', marginBottom: '12px' }}>
            Identidad del proyecto
          </h2>
          <p style={{ color: '#e5e5e5', fontSize: '.95rem', lineHeight: 1.75 }}>
            Proyecto académico estudiantil de la carrera de Ingeniería de Sistemas de Información de la Pontificia Universidad Católica del Ecuador (PUCE), asignatura Emprendimiento Tecnológico, desarrollado con metodología de aprendizaje-servicio y con el apoyo de la Coordinación de Aprendizaje-Servicio. No es un producto oficial de la PUCE. Profesor tutor: Ing. Francisco Rodríguez, MsC · frodriguez@puce.edu.ec
          </p>
        </section>

        {/* Contacto del equipo (no institucional) */}
        <section
          style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '22px 26px',
            marginBottom: '18px',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px' }}>
            Contacto del equipo desarrollador
          </h2>
          <p style={{ color: '#a3a3a3', fontSize: '.9rem', lineHeight: 1.7, marginBottom: '10px' }}>
            Para consultas técnicas, soporte durante las pruebas o reportes de la aplicación, escribe al correo del equipo (no institucional):
          </p>
          <p style={{ fontSize: '.92rem', color: '#e5e5e5', fontWeight: 600 }}>
            Equipo TUTLY:{' '}
            <a href={`mailto:${TEAM_EMAIL}`} style={{ color: '#6090ff', textDecoration: 'none' }}>
              {TEAM_EMAIL}
            </a>
            {' · '}Privacidad:{' '}
            <a href={`mailto:${PRIVACY_EMAIL}`} style={{ color: '#6090ff', textDecoration: 'none' }}>
              {PRIVACY_EMAIL}
            </a>
          </p>
        </section>

        {/* Uso de IA y Versión Beta */}
        <section
          style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '22px 26px',
            marginBottom: '18px',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px' }}>
            Alcance de esta versión beta y uso de IA
          </h2>
          <p style={{ color: '#a3a3a3', fontSize: '.9rem', lineHeight: 1.7 }}>
            Esta es una <strong style={{ color: '#fbbf24' }}>versión beta</strong> pensada para validar el flujo de tutorías asincrónicas con datos ficticios de prueba. En esta versión <strong style={{ color: '#e5e5e5' }}>no se envían textos ni imágenes a servicios externos de inteligencia artificial</strong>: las dudas son respondidas directamente por el rol docente/tutor dentro de la plataforma.
          </p>
        </section>

        {/* Datos indispensables */}
        <section
          style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '22px 26px',
            marginBottom: '28px',
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>
            Datos mínimos que solicita la aplicación
          </h2>
          <div style={{ display: 'grid', gap: '10px' }}>
            {MINIMAL_DATA.map((item) => (
              <div
                key={item.field}
                style={{
                  background: '#111',
                  border: '1px solid #262626',
                  borderRadius: '10px',
                  padding: '12px 14px',
                }}
              >
                <p style={{ fontSize: '.88rem', fontWeight: 700, color: '#e5e5e5', marginBottom: '4px' }}>
                  {item.field}
                </p>
                <p style={{ fontSize: '.84rem', color: '#a3a3a3', lineHeight: 1.6 }}>
                  {item.purpose}
                </p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '14px', fontSize: '.83rem', color: '#a3a3a3', lineHeight: 1.6 }}>
            La aplicación nunca solicita número de cédula, dirección domiciliaria, calificaciones reales, datos de salud ni ubicación en vivo.
          </p>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link
            to="/login"
            style={{
              padding: '11px 22px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #2F5BEA 0%, #7c3aed 100%)',
              color: '#fff',
              textDecoration: 'none',
              fontSize: '.88rem',
              fontWeight: 700,
            }}
          >
            Probar la plataforma
          </Link>
          <Link
            to="/privacidad"
            style={{
              padding: '11px 18px',
              borderRadius: '9px',
              border: '1px solid #333',
              color: '#e5e5e5',
              textDecoration: 'none',
              fontSize: '.88rem',
              fontWeight: 500,
            }}
          >
            Política de Privacidad
          </Link>
          <Link
            to="/terminos"
            style={{
              padding: '11px 18px',
              borderRadius: '9px',
              border: '1px solid #333',
              color: '#e5e5e5',
              textDecoration: 'none',
              fontSize: '.88rem',
              fontWeight: 500,
            }}
          >
            Términos y Condiciones
          </Link>
        </div>
      </main>
    </div>
  );
}
