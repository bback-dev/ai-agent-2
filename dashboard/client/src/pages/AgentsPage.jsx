import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getAgents, updateAgentStatus } from '../api/agents.js';
import { useEventSource } from '../hooks/useEventSource.js';

const AGENT_STATUSES = ['IDLE', 'RUNNING', 'ERROR'];

function AgentCard({ agent, index, onStatusChange }) {
  const [selectedStatus, setSelectedStatus] = useState(agent.status);
  const [updating, setUpdating] = useState(false);

  const handleStatusUpdate = async () => {
    if (selectedStatus === agent.status) return;
    setUpdating(true);
    try {
      await onStatusChange(agent.id, selectedStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Card
      hover
      style={{
        animation: `fadeInUp 0.4s ease both`,
        animationDelay: `${index * 0.06}s`,
        opacity: 0,
      }}
    >
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Link
          to={`/agents/${agent.id}`}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '18px',
            fontWeight: 800,
            color: 'var(--text-primary)',
            textDecoration: 'none',
            letterSpacing: '0.02em',
          }}
        >
          {agent.name}
        </Link>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--text-muted)',
          marginTop: 'var(--space-1)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}>
          {agent.role}
        </div>
      </div>

      <div style={{ marginBottom: 'var(--space-4)' }}>
        <StatusBadge status={agent.status} />
      </div>

      {agent.currentTask && (
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--text-secondary)',
          marginBottom: 'var(--space-4)',
          padding: '6px 10px',
          backgroundColor: 'var(--bg-overlay)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
        }}>
          ↳ {agent.currentTask}
        </div>
      )}

      {agent.lastRunAt && (
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          marginBottom: 'var(--space-4)',
        }}>
          LAST RUN: {new Date(agent.lastRunAt).toLocaleTimeString('ko-KR')}
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'auto' }}>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{
            flex: 1,
            backgroundColor: 'var(--bg-overlay)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            padding: '4px 8px',
            cursor: 'pointer',
          }}
        >
          {AGENT_STATUSES.map(s => (
            <option key={s} value={s} style={{ backgroundColor: 'var(--bg-surface)' }}>{s}</option>
          ))}
        </select>
        <button
          onClick={handleStatusUpdate}
          disabled={updating || selectedStatus === agent.status}
          style={{
            padding: '4px 12px',
            backgroundColor: 'var(--accent-dim)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            cursor: updating || selectedStatus === agent.status ? 'not-allowed' : 'pointer',
            opacity: updating || selectedStatus === agent.status ? 0.5 : 1,
            transition: 'opacity var(--transition-fast)',
            letterSpacing: '0.08em',
          }}
        >
          {updating ? '...' : 'SET'}
        </button>
      </div>
    </Card>
  );
}

export default function AgentsPage() {
  const { data: streamData, connected } = useEventSource('/api/agents/stream');
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (streamData) {
      setAgents(streamData);
      setLoading(false);
      setError(null);
    }
  }, [streamData]);

  const handleStatusChange = async (id, status) => {
    await updateAgentStatus(id, status);
    const fresh = await getAgents();
    setAgents(fresh);
  };

  if (loading) {
    return (
      <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '13px' }}>
        LOADING AGENTS...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--status-error)', fontSize: '13px' }}>
        ERROR: {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '28px',
          fontWeight: 800,
          letterSpacing: '-0.01em',
          color: 'var(--text-primary)',
        }}>
          AGENTS
        </h1>
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginTop: 'var(--space-2)',
          letterSpacing: '0.08em',
        }}>
          {agents.length} REGISTERED · {agents.filter(a => a.status === 'RUNNING').length} ACTIVE
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            marginLeft: 'var(--space-4)',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: connected ? 'var(--status-running)' : 'var(--text-muted)',
            letterSpacing: '0.08em',
          }}>
            <span style={{
              width: '5px', height: '5px',
              borderRadius: '50%',
              backgroundColor: connected ? 'var(--status-running)' : 'var(--text-muted)',
              animation: connected ? 'pulse-ring 2s infinite' : 'none',
            }} />
            {connected ? 'LIVE' : 'POLLING'}
          </span>
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: 'var(--space-4)',
      }}>
        {agents.map((agent, i) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            index={i}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>
    </div>
  );
}
