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
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e5e5e5', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Navbar />

      <main style={{ padding: 'clamp(36px, 6vw, 72px) clamp(16px, 5vw, 40px)' }}>
        <article style={{ maxWidth: '800px', margin: '0 auto' }}>
          <Link to="/" style={{
            display: 'inline-block',
            marginBottom: '32px',
            padding: '9px 16px',
            border: '1px solid #333',
            borderRadius: '8px',
            color: '#a3a3a3',
            textDecoration: 'none',
            fontSize: '.84rem',
          }}>
            &#8592; Volver al inicio
          </Link>

          <p style={{
            color: '#6090ff',
            fontSize: '.75rem',
            fontWeight: 700,
            letterSpacing: '.14em',
            textTransform: 'uppercase',
            marginBottom: '10px',
          }}>
            Documento legal · Versión beta
          </p>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
            lineHeight: 1.2,
            marginBottom: '16px',
          }}>
            Términos y Condiciones
          </h1>
          <p style={{ color: '#a3a3a3', lineHeight: 1.7, marginBottom: '32px' }}>
            Estas reglas describen el uso responsable de TUTLY como prototipo de apoyo académico.
          </p>

          <div style={{ display: 'grid', gap: '14px', marginBottom: '32px' }}>
            {sections.map((section) => (
              <section key={section.title} style={{
                background: '#1a1a1a',
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '22px 24px',
              }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '8px' }}>
                  {section.title}
                </h2>
                <p style={{ color: '#a3a3a3', fontSize: '.9rem', lineHeight: 1.75 }}>
                  {section.text}
                </p>
              </section>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Link to="/privacidad" style={{
              padding: '9px 16px', borderRadius: '8px', border: '1px solid #333',
              color: '#a3a3a3', textDecoration: 'none', fontSize: '.84rem',
            }}>
              Ver Política de Privacidad
            </Link>
            <Link to="/acerca" style={{
              padding: '9px 16px', borderRadius: '8px', border: '1px solid #333',
              color: '#a3a3a3', textDecoration: 'none', fontSize: '.84rem',
            }}>
              Acerca del proyecto
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
