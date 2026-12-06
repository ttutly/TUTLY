import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import { TEAM_EMAIL } from './data/demoStore';

function SectionLabel({ children }) {
  return (
    <p
      style={{
        fontSize: '.72rem',
        fontWeight: 700,
        letterSpacing: '.14em',
        textTransform: 'uppercase',
        color: 'var(--primary)',
        marginBottom: '8px',
        textAlign: 'center',
      }}
    >
      {children}
    </p>
  );
}

function SectionTitle({ children }) {
  return (
    <h2
      style={{
        fontSize: 'clamp(1.3rem, 3vw, 1.95rem)',
        fontWeight: 800,
        color: 'var(--ink)',
        textAlign: 'center',
        marginBottom: '34px',
        lineHeight: 1.25,
      }}
    >
      {children}
    </h2>
  );
}

export default function Landing() {
  return (
    <div style={{ background: 'var(--bg-paper)', color: 'var(--ink)', minHeight: '100vh' }}>
      <Navbar />

      {/* ══ HERO (Cuaderno cuadriculado sutil) ══ */}
      <section
        className="tly-pad tly-grid-paper"
        style={{
          paddingLeft: 'clamp(18px,5vw,72px)',
          paddingRight: 'clamp(18px,5vw,72px)',
          paddingTop: 'clamp(52px,9vw,96px)',
          paddingBottom: 'clamp(52px,8vw,88px)',
          textAlign: 'center',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div
            className="tly-up1"
            style={{
              display: 'inline-block',
              marginBottom: '22px',
              padding: '6px 16px',
              borderRadius: '999px',
              border: '1px solid var(--accent-border)',
              background: 'var(--accent-soft)',
              fontSize: '.74rem',
              fontWeight: 700,
              letterSpacing: '.06em',
              color: 'var(--accent-ink)',
              textTransform: 'uppercase',
            }}
          >
            Versión beta · Tutoría escolar asincrónica
          </div>

          <h1
            className="tly-up2"
            style={{
              fontSize: 'clamp(2.1rem, 5.5vw, 3.9rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-.025em',
              color: 'var(--ink)',
              marginBottom: '20px',
            }}
          >
            Tutoría que{' '}
            <span className="tly-highlight">sí te destraba</span>{' '}
            en tus tareas
          </h1>

          <p
            className="tly-up3"
            style={{
              fontSize: 'clamp(.98rem, 2vw, 1.16rem)',
              color: 'var(--ink-muted)',
              maxWidth: '560px',
              margin: '0 auto 32px',
              lineHeight: 1.7,
            }}
          >
            Aprender es más fácil cuando un docente te explica el{' '}
            <strong style={{ color: 'var(--primary)', fontWeight: 700 }}>porqué</strong>{' '}
            del paso donde te quedaste, con un audio corto o guía clara sin esperar hasta el otro día.
          </p>

          <div
            className="tly-up4"
            style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link
              to="/login"
              className="tly-btn-primary"
              style={{ padding: '14px 32px', fontSize: '.95rem' }}
            >
              Entrar a la Plataforma
            </Link>
            <Link
              to="/acerca"
              className="tly-btn-secondary"
              style={{ padding: '14px 24px', fontSize: '.92rem' }}
            >
              Acerca del proyecto
            </Link>
          </div>
        </div>
      </section>

      {/* ══ STAT HIGHLIGHT ══ */}
      <section
        className="tly-pad"
        style={{
          paddingLeft: 'clamp(18px,5vw,72px)',
          paddingRight: 'clamp(18px,5vw,72px)',
          paddingTop: 'clamp(48px,7vw,76px)',
          paddingBottom: 'clamp(48px,7vw,76px)',
          background: 'var(--bg-tinted)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ maxWidth: '940px', margin: '0 auto' }}>
          <SectionLabel>El problema real</SectionLabel>

          <div
            className="tly-card"
            style={{
              padding: 'clamp(24px,4vw,38px) clamp(20px,4vw,42px)',
              marginBottom: '22px',
              textAlign: 'center',
              borderLeft: '5px solid var(--primary)',
            }}
          >
            <p style={{ fontSize: 'clamp(1.05rem, 2.5vw, 1.45rem)', fontWeight: 700, color: 'var(--ink)', lineHeight: 1.5 }}>
              <span style={{ color: 'var(--primary)', fontWeight: 800 }}>10 de cada 12 estudiantes</span>{' '}
              pierden entre{' '}
              <span className="tly-highlight" style={{ fontWeight: 800 }}>30 y 60 minutos</span>{' '}
              bloqueados en una sola tarea
            </p>
          </div>

          <div className="tly-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}>
            {[
              { v: '10 / 12', d: 'estudiantes se bloquean en una tarea antes de rendirse o copiar' },
              { v: '30–60 min', d: 'perdidos por cada bloqueo no resuelto en promedio' },
              { v: '1 explicación', d: 'clara de un tutor puede destrabar horas de frustración' },
            ].map((s, i) => (
              <div key={i} className="tly-card tly-card-hover" style={{ padding: '22px 20px' }}>
                <p
                  className="tly-display"
                  style={{
                    fontSize: 'clamp(1.3rem,2.8vw,1.8rem)',
                    fontWeight: 800,
                    color: 'var(--primary)',
                    marginBottom: '8px',
                    lineHeight: 1.1,
                  }}
                >
                  {s.v}
                </p>
                <p style={{ fontSize: '.86rem', color: 'var(--ink-muted)', lineHeight: 1.6 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section
        className="tly-pad"
        style={{
          paddingLeft: 'clamp(18px,5vw,72px)',
          paddingRight: 'clamp(18px,5vw,72px)',
          paddingTop: 'clamp(52px,7vw,80px)',
          paddingBottom: 'clamp(52px,7vw,80px)',
        }}
      >
        <div style={{ maxWidth: '940px', margin: '0 auto' }}>
          <SectionLabel>En menos de 3 minutos</SectionLabel>
          <SectionTitle>¿Cómo funciona?</SectionTitle>

          <div className="tly-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {[
              {
                n: '01',
                t: 'Escribe tu duda o sube una foto',
                d: 'Describe el paso donde te bloqueaste o adjunta una foto de tu cuaderno.',
              },
              {
                n: '02',
                t: 'Recibe audio o guía del tutor',
                d: 'Un docente te responde con una explicación clara para que entiendas el porqué.',
              },
              {
                n: '03',
                t: 'Termina tu tarea con seguridad',
                d: 'Retomas el ejercicio por tu cuenta, sin copiar ni perder la tarde.',
              },
            ].map((step) => (
              <div key={step.n} className="tly-card tly-card-hover" style={{ padding: '24px 22px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    fontSize: '.7rem',
                    fontWeight: 800,
                    letterSpacing: '.1em',
                    marginBottom: '14px',
                  }}
                >
                  PASO {step.n}
                </span>
                <h3 style={{ fontSize: '.98rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px', lineHeight: 1.4 }}>
                  {step.t}
                </h3>
                <p style={{ fontSize: '.86rem', color: 'var(--ink-muted)', lineHeight: 1.65 }}>{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ SECOND CTA ══ */}
      <section
        className="tly-pad tly-grid-paper"
        style={{
          paddingLeft: 'clamp(18px,5vw,72px)',
          paddingRight: 'clamp(18px,5vw,72px)',
          paddingTop: 'clamp(52px,7vw,84px)',
          paddingBottom: 'clamp(52px,7vw,84px)',
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <h2 style={{ fontSize: 'clamp(1.35rem,3vw,2rem)', fontWeight: 800, color: 'var(--ink)', marginBottom: '12px', lineHeight: 1.25 }}>
          Deja de perder tiempo.<br />Empieza a entender de verdad.
        </h2>
        <p style={{ fontSize: '.95rem', color: 'var(--ink-muted)', marginBottom: '28px' }}>
          Prueba TUTLY en versión beta con las cuentas de demostración precargadas.
        </p>
        <Link
          to="/login"
          className="tly-btn-primary"
          style={{ padding: '14px 40px', fontSize: '.95rem' }}
        >
          Entrar a la Plataforma
        </Link>
      </section>

      {/* ══ FOOTER ══ */}
      <footer
        style={{
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          padding: '24px clamp(18px,5vw,72px)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          textAlign: 'center',
          fontSize: '.78rem',
          color: 'var(--ink-muted)',
        }}
      >
        <span>
          © {new Date().getFullYear()} <strong style={{ color: 'var(--ink)' }}>TUTLY</strong> · Versión beta educativa
        </span>
        <span style={{ color: 'var(--border-strong)' }}>·</span>
        <Link to="/acerca" className="tly-foot-a">Acerca de</Link>
        <span style={{ color: 'var(--border-strong)' }}>·</span>
        <Link to="/privacidad" className="tly-foot-a">Política de Privacidad</Link>
        <span style={{ color: 'var(--border-strong)' }}>·</span>
        <Link to="/terminos" className="tly-foot-a">Términos y Condiciones</Link>
        <span style={{ color: 'var(--border-strong)' }}>·</span>
        <a href={`mailto:${TEAM_EMAIL}`} className="tly-foot-a">{TEAM_EMAIL}</a>
      </footer>
    </div>
  );
}
