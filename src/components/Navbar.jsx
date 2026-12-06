import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getSessionUser, logoutUser, subscribeAuthChange } from '../data/demoStore';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    const syncUser = async () => {
      const current = await getSessionUser();
      if (active) setUser(current);
    };
    syncUser();
    const unsubscribe = subscribeAuthChange(() => {
      syncUser();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    navigate('/login');
  };

  const linkStyle = (path) => {
    const active = location.pathname === path;
    return {
      padding: '7px 12px',
      borderRadius: '8px',
      color: active ? 'var(--primary)' : 'var(--ink-muted)',
      background: active ? 'var(--primary-soft)' : 'transparent',
      border: active ? '1px solid var(--primary-border)' : '1px solid transparent',
      textDecoration: 'none',
      fontSize: '.82rem',
      fontWeight: active ? 700 : 500,
      whiteSpace: 'nowrap',
    };
  };

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '10px clamp(14px, 4vw, 56px)',
        minHeight: '60px',
        background: 'rgba(251, 249, 244, 0.94)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Link
          to="/"
          className="tly-display"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 800,
            fontSize: '1.05rem',
            letterSpacing: '.06em',
            color: 'var(--primary)',
            textDecoration: 'none',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'var(--primary)',
              color: '#FFFFFF',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              <path d="M8 7h8" />
              <path d="M8 11h6" />
            </svg>
          </span>
          TUTLY
        </Link>

        <span
          style={{
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'var(--accent-soft)',
            border: '1px solid var(--accent-border)',
            color: 'var(--accent-ink)',
            fontSize: '.67rem',
            fontWeight: 700,
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          Versión beta
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <Link to="/" style={linkStyle('/')}>
          Inicio
        </Link>
        <Link to="/acerca" style={linkStyle('/acerca')}>
          Acerca de
        </Link>
        {user ? (
          <>
            <Link
              to="/panel"
              className="tly-btn-primary"
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '.82rem',
              }}
            >
              Mi Panel
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="tly-btn-secondary"
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                fontSize: '.8rem',
              }}
            >
              Salir
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="tly-btn-primary"
            style={{
              padding: '8px 15px',
              borderRadius: '8px',
              fontSize: '.82rem',
            }}
          >
            Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  );
}
