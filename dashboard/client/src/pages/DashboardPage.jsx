import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardSummary } from '../api/dashboard.js';
import { useError } from '../context/ErrorContext.jsx';

function StatCard({ value, label, sublabel, onClick, accent = false, index = 0 }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: 'var(--space-6)',
        backgroundColor: hovered ? 'var(--bg-hover)' : 'var(--bg-card)',
        border: accent
          ? '1px solid var(--border-accent)'
          : `1px solid ${hovered ? 'rgba(255,255,255,0.12)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-md)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all var(--transition-base)',
        animation: `fadeInUp 0.5s ease both`,
        animationDelay: `${index * 0.08}s`,
        opacity: 0,
        boxShadow: accent ? 'var(--accent-glow)' : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {typeof value === 'number' && (
        <div style={{
          position: 'absolute',
          right: '-8px',
          bottom: '-16px',
          fontFamily: 'var(--font-display)',
          fontSize: '80px',
          fontWeight: 800,
          color: accent ? 'rgba(0, 212, 255, 0.05)' : 'rgba(255,255,255,0.03)',
          lineHeight: 1,
          userSelect: 'none',
          pointerEvents: 'none',
        }}>
          {value}
        </div>
      )}

      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--text-muted)',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        marginBottom: 'var(--space-3)',
      }}>
        {label}
      </div>

      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: typeof value === 'number' ? '3.5rem' : '1.6rem',
        fontWeight: 800,
        color: accent ? 'var(--accent)' : 'var(--text-primary)',
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}>
        {value ?? '—'}
      </div>

      {sublabel && (
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--text-muted)',
          marginTop: 'var(--space-2)',
          lineHeight: 1.5,
        }}>
          {sublabel}
        </div>
      )}

      {onClick && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          right: '16px',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: hovered ? 'var(--accent)' : 'var(--text-muted)',
          transition: 'color var(--transition-fast)',
          letterSpacing: '0.08em',
        }}>
          VIEW →
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { setHasError } = useError();

  useEffect(() => {
    getDashboardSummary()
      .then((data) => {
        setSummary(data);
        setHasError(data.hasError || false);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [setHasError]);

  if (loading) {
    return (
      <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '13px' }}>
        LOADING SYSTEM STATUS...
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-12)' }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.2em',
          marginBottom: 'var(--space-2)',
        }}>
          SYSTEM OVERVIEW
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '40px',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}>
          AGENT OPS
          <span style={{ color: 'var(--accent)', marginLeft: '8px' }}>DASHBOARD</span>
        </h1>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 'var(--space-4)',
        marginBottom: 'var(--space-8)',
      }}>
        <StatCard
          value={summary?.agentCount ?? 0}
          label="TOTAL AGENTS"
          sublabel="Registered in system"
          onClick={() => navigate('/agents')}
          index={0}
        />
        <StatCard
          value={summary?.inProgressCount ?? 0}
          label="IN PROGRESS"
          sublabel="Tasks currently running"
          onClick={() => navigate('/tasks')}
          accent={summary?.inProgressCount > 0}
          index={1}
        />
        <StatCard
          value={summary?.selectedStrategy?.name ?? 'NONE'}
          label="ACTIVE STRATEGY"
          sublabel={`Current model selection strategy`}
          onClick={() => navigate('/strategies')}
          index={2}
        />
        <StatCard
          value={summary?.latestLog ? `"${summary.latestLog.message.slice(0, 40)}${summary.latestLog.message.length > 40 ? '...' : ''}"` : 'NO LOGS'}
          label="LATEST LOG"
          sublabel={summary?.latestLog ? `[${summary.latestLog.agentId}]` : ''}
          onClick={() => navigate('/logs')}
          index={3}
        />
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-4)',
        padding: 'var(--space-4) var(--space-6)',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-muted)',
      }}>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: summary?.hasError ? 'var(--status-error)' : 'var(--status-running)',
          flexShrink: 0,
          animation: summary?.hasError ? 'none' : 'pulse-ring 2s infinite',
        }} />
        <span>
          SYSTEM STATUS: {summary?.hasError ? 'DEGRADED — ERROR AGENTS DETECTED' : 'OPERATIONAL'}
        </span>
        <span style={{ marginLeft: 'auto', letterSpacing: '0.06em' }}>
          {new Date().toLocaleString('ko-KR')}
        </span>
      </div>
    </div>
  );
}
