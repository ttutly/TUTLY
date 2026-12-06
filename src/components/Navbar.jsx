import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getSessionUser, logoutUser } from '../data/demoStore';

const grad = 'linear-gradient(135deg, #2F5BEA 0%, #7c3aed 100%)';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getSessionUser();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const linkStyle = (path) => ({
    padding: '7px 12px',
    borderRadius: '8px',
    color: location.pathname === path ? '#e5e5e5' : '#a3a3a3',
    border: location.pathname === path ? '1px solid #2F5BEA' : '1px solid transparent',
    textDecoration: 'none',
    fontSize: '.8rem',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  });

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
        minHeight: '58px',
        background: 'rgba(10,10,10,.94)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid #1f1f1f',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Link
          to="/"
          style={{
            fontWeight: 900,
            fontSize: '.98rem',
            letterSpacing: '.14em',
            background: grad,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textDecoration: 'none',
          }}
        >
          TUTLY
        </Link>
        <span
          style={{
            padding: '3px 9px',
            borderRadius: '999px',
            background: 'rgba(245, 158, 11, 0.14)',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            color: '#fbbf24',
            fontSize: '.66rem',
            fontWeight: 700,
            letterSpacing: '.08em',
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
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                background: grad,
                color: '#fff',
                textDecoration: 'none',
                fontSize: '.8rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              Mi Panel
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                background: 'transparent',
                border: '1px solid #333',
                color: '#a3a3a3',
                fontSize: '.78rem',
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: "'Inter', system-ui, sans-serif",
              }}
            >
              Salir
            </button>
          </>
        ) : (
          <Link
            to="/login"
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: '1px solid #333',
              color: '#e5e5e5',
              textDecoration: 'none',
              fontSize: '.8rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  );
}
