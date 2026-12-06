import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';

const sections = [
  {
    title: 'Respeto a los tutores y estudiantes',
    text: 'Mantén una comunicación respetuosa dentro de la plataforma. No se permiten insultos, acoso ni conductas discriminatorias.',
  },
  {
    title: 'Uso académico responsable',
    text: 'TUTLY es exclusivamente una herramienta de apoyo académico en versión beta. Utiliza las explicaciones para aprender y desarrollar tus propias habilidades.',
  },
  {
    title: 'No usar durante exámenes',
    text: 'Está prohibido utilizar la plataforma para hacer trampa en exámenes, evaluaciones u otras actividades en las que no se permita ayuda externa.',
  },
  {
    title: 'No ingresar datos personales sensibles',
    text: 'Evita escribir nombres reales de terceros, número de cédula, dirección, teléfono, notas reales o datos de salud al publicar tus dudas.',
  },
];

export default function Terminos() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-paper)', color: 'var(--ink)' }}>
      <Navbar />

      <main style={{ padding: 'clamp(36px, 6vw, 68px) clamp(16px, 5vw, 40px)' }}>
        <article style={{ maxWidth: '800px', margin: '0 auto' }}>
          <Link
            to="/"
            className="tly-btn-secondary"
            style={{ padding: '8px 16px', marginBottom: '32px', fontSize: '.84rem' }}
          >
            &#8592; Volver al inicio
          </Link>

          <p style={{
            color: 'var(--primary)',
            fontSize: '.74rem',
            fontWeight: 700,
            letterSpacing: '.14em',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}>
            Documento legal · Versión beta
          </p>
          <h1 style={{
            fontSize: 'clamp(1.75rem, 4vw, 2.4rem)',
            fontWeight: 800,
            lineHeight: 1.2,
            marginBottom: '14px',
            color: 'var(--ink)',
          }}>
            Términos y Condiciones
          </h1>
          <p style={{ color: 'var(--ink-muted)', lineHeight: 1.7, marginBottom: '28px' }}>
            Estas reglas describen el uso responsable de TUTLY como prototipo de apoyo académico.
          </p>

          <div style={{ display: 'grid', gap: '12px', marginBottom: '28px' }}>
            {sections.map((section) => (
              <section key={section.title} className="tly-card" style={{ padding: '20px 24px' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
                  {section.title}
                </h2>
                <p style={{ color: 'var(--ink-muted)', fontSize: '.9rem', lineHeight: 1.75 }}>
                  {section.text}
                </p>
              </section>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Link to="/privacidad" className="tly-btn-secondary" style={{ padding: '9px 16px', fontSize: '.84rem' }}>
              Ver Política de Privacidad
            </Link>
            <Link to="/acerca" className="tly-btn-secondary" style={{ padding: '9px 16px', fontSize: '.84rem' }}>
              Acerca del proyecto
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
