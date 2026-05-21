import { NavLink } from 'react-router-dom';
import { useError } from '../context/ErrorContext.jsx';
import { useEventSource } from '../hooks/useEventSource.js';

const NAV_ITEMS = [
  { path: '/', label: 'DASHBOARD', icon: '◈' },
  { path: '/agents', label: 'AGENTS', icon: '◉' },
  { path: '/tasks', label: 'TASKS', icon: '◫' },
  { path: '/logs', label: 'LOGS', icon: '◧' },
  { path: '/strategies', label: 'STRATEGY', icon: '◬' },
];

export default function NavBar() {
  const { hasError, dismissed, setDismissed } = useError();
  const { connected } = useEventSource('/api/agents/stream');
  return (
    <nav style={{
      position: 'fixed',
      left: 0,
      top: 0,
      bottom: 0,
      width: '200px',
      backgroundColor: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '0',
      zIndex: 100,
    }}>
      <div style={{
        padding: '24px 20px 20px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '13px',
          fontWeight: 800,
          color: 'var(--accent)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
        }}>
          AGENT<br />OPS
        </div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          marginTop: '4px',
          letterSpacing: '0.1em',
        }}>
          v0.1.0
        </div>
      </div>

      {hasError && !dismissed && (
        <div style={{
          backgroundColor: 'var(--status-error-bg)',
          borderBottom: '1px solid var(--status-error)',
          padding: '8px 20px',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--status-error)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          letterSpacing: '0.05em',
        }}>
          <span
            onClick={() => window.location.href = '/agents'}
            style={{ cursor: 'pointer' }}
          >
            ⚠ ERROR DETECTED
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); setDismissed(true); }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--status-error)',
              cursor: 'pointer',
              fontSize: '12px',
              padding: '0 4px',
            }}
          >
            ×
          </button>
        </div>
      )}

      <div style={{ flex: 1, padding: '12px 0' }}>
        {NAV_ITEMS.map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 20px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              textDecoration: 'none',
              letterSpacing: '0.1em',
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              backgroundColor: isActive ? 'var(--accent-dim)' : 'transparent',
              transition: 'all var(--transition-fast)',
            })}
          >
            <span style={{ fontSize: '14px', lineHeight: 1 }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </div>

      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: connected ? 'var(--status-running)' : 'var(--text-muted)',
        letterSpacing: '0.08em',
      }}>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: connected ? 'var(--status-running)' : 'var(--text-muted)',
          display: 'inline-block',
          animation: connected ? 'pulse-ring 2s infinite' : 'none',
        }} />
        {connected ? 'CONNECTED' : 'OFFLINE'}
      </div>
    </nav>
  );
}
