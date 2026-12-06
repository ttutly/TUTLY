import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { TEAM_EMAIL } from './data/demoStore';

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
    <div style={{ minHeight: '100vh', background: 'var(--bg-paper)', color: 'var(--ink)' }}>
      <Navbar />

      <main
        style={{
          maxWidth: '820px',
          margin: '0 auto',
          padding: 'clamp(36px, 6vw, 68px) clamp(16px, 5vw, 32px)',
        }}
      >
        <div style={{ marginBottom: '28px' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent-ink)',
              fontSize: '.72rem',
              fontWeight: 700,
              letterSpacing: '.08em',
              textTransform: 'uppercase',
              marginBottom: '12px',
            }}
          >
            Versión beta · Prototipo académico
          </span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.35rem)', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px', color: 'var(--ink)' }}>
            Acerca de TUTLY
          </h1>
          <p style={{ color: 'var(--ink-muted)', fontSize: '.95rem', lineHeight: 1.65 }}>
            Plataforma web de tutorías académicas asincrónicas diseñada para destrabar dudas puntuales en pocos minutos mediante explicaciones claras en audio y texto.
          </p>
        </div>

        {/* Declaración académica obligatoria */}
        <section
          className="tly-card"
          style={{
            padding: '24px 26px',
            marginBottom: '16px',
            borderLeft: '4px solid var(--primary)',
          }}
        >
          <h2 style={{ fontSize: '.78rem', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '10px' }}>
            Identidad del proyecto
          </h2>
          <p style={{ color: 'var(--ink)', fontSize: '.95rem', lineHeight: 1.75 }}>
            Proyecto académico estudiantil de la carrera de Ingeniería de Sistemas de Información de la Pontificia Universidad Católica del Ecuador (PUCE), asignatura Emprendimiento Tecnológico, desarrollado con metodología de aprendizaje-servicio y con el apoyo de la Coordinación de Aprendizaje-Servicio. No es un producto oficial de la PUCE. Profesor tutor: Ing. Francisco Rodríguez, MsC · frodriguez@puce.edu.ec
          </p>
        </section>

        {/* Contacto del equipo (no institucional) */}
        <section className="tly-card" style={{ padding: '22px 26px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
            Contacto del equipo desarrollador
          </h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '.9rem', lineHeight: 1.7, marginBottom: '10px' }}>
            Para consultas técnicas, soporte durante las pruebas o reportes de la aplicación, escribe al correo del equipo (no institucional):
          </p>
          <p style={{ fontSize: '.92rem', color: 'var(--ink)', fontWeight: 600 }}>
            Equipo TUTLY:{' '}
            <a href={`mailto:${TEAM_EMAIL}`} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
              {TEAM_EMAIL}
            </a>
          </p>
        </section>

        {/* Uso de IA y Versión Beta */}
        <section className="tly-card" style={{ padding: '22px 26px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
            Alcance de esta versión beta y uso de IA
          </h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '.9rem', lineHeight: 1.7 }}>
            Esta es una <strong style={{ color: 'var(--accent-ink)' }}>versión beta</strong> pensada para validar el flujo de tutorías asincrónicas con datos ficticios de prueba. En esta versión <strong style={{ color: 'var(--ink)' }}>no se envían textos ni imágenes a servicios externos de inteligencia artificial</strong>: las dudas son respondidas directamente por el rol docente/tutor dentro de la plataforma.
          </p>
        </section>

        {/* Datos indispensables */}
        <section className="tly-card" style={{ padding: '22px 26px', marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '12px', color: 'var(--ink)' }}>
            Datos mínimos que solicita la aplicación
          </h2>
          <div style={{ display: 'grid', gap: '10px' }}>
            {MINIMAL_DATA.map((item) => (
              <div
                key={item.field}
                style={{
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                }}
              >
                <p style={{ fontSize: '.89rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '4px' }}>
                  {item.field}
                </p>
                <p style={{ fontSize: '.84rem', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                  {item.purpose}
                </p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '14px', fontSize: '.83rem', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
            La aplicación nunca solicita número de cédula, dirección domiciliaria, calificaciones reales, datos de salud ni ubicación en vivo.
          </p>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link to="/login" className="tly-btn-primary" style={{ padding: '11px 22px', fontSize: '.88rem' }}>
            Probar la plataforma
          </Link>
          <Link to="/privacidad" className="tly-btn-secondary" style={{ padding: '11px 18px', fontSize: '.88rem' }}>
            Política de Privacidad
          </Link>
          <Link to="/terminos" className="tly-btn-secondary" style={{ padding: '11px 18px', fontSize: '.88rem' }}>
            Términos y Condiciones
          </Link>
        </div>
      </main>
    </div>
  );
}
