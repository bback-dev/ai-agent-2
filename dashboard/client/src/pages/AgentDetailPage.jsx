import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { getAgent } from '../api/agents.js';
import { getTasks } from '../api/tasks.js';
import { getLogs } from '../api/logs.js';

function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString('ko-KR', { hour12: false });
  } catch {
    return '??:??:??';
  }
}

export default function AgentDetailPage() {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      setLoading(true);
      setNotFound(false);
      try {
        const [agentData, taskData, logData] = await Promise.all([
          getAgent(id),
          getTasks(id),
          getLogs(id),
        ]);
        if (cancelled) return;
        setAgent(agentData);
        setTasks(Array.isArray(taskData) ? taskData : []);
        setLogs(Array.isArray(logData) ? logData : []);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          fontSize: '13px',
          letterSpacing: '0.08em',
        }}
      >
        LOADING AGENT DATA...
      </div>
    );
  }

  if (notFound || !agent) {
    return (
      <div>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            color: 'var(--status-error)',
            fontSize: '13px',
            letterSpacing: '0.08em',
          }}
        >
          AGENT NOT FOUND: {id}
        </div>
        <Link
          to="/agents"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--accent)',
            marginTop: 'var(--space-3)',
            display: 'inline-block',
            letterSpacing: '0.08em',
            textDecoration: 'none',
          }}
        >
          ← BACK TO AGENTS
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <Link
          to="/agents"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            letterSpacing: '0.08em',
            textDecoration: 'none',
          }}
        >
          AGENTS
        </Link>
        <span
          style={{
            color: 'var(--text-muted)',
            margin: '0 var(--space-2)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
          }}
        >
          /
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            letterSpacing: '0.08em',
          }}
        >
          {agent.id}
        </span>
      </div>

      <div
        style={{
          padding: 'var(--space-6)',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--space-6)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 'var(--space-6)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.25rem',
              fontWeight: 800,
              letterSpacing: '-0.01em',
              color: 'var(--text-primary)',
              marginBottom: 'var(--space-2)',
              lineHeight: 1.1,
              wordBreak: 'break-word',
            }}
          >
            {agent.name}
          </h1>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--text-muted)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: 'var(--space-4)',
            }}
          >
            {agent.role}
          </div>
          <StatusBadge status={agent.status} size="md" />
        </div>

        <div style={{ textAlign: 'right', minWidth: 0 }}>
          {agent.currentTask && (
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                marginBottom: 'var(--space-2)',
                letterSpacing: '0.06em',
              }}
            >
              TASK: <span style={{ color: 'var(--text-primary)' }}>{agent.currentTask}</span>
            </div>
          )}
          {agent.lastRunAt && (
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--text-muted)',
                letterSpacing: '0.08em',
              }}
            >
              LAST RUN: {new Date(agent.lastRunAt).toLocaleString('ko-KR')}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            backgroundColor: 'var(--bg-card)',
          }}
        >
          <div
            style={{
              padding: '10px var(--space-4)',
              borderBottom: '1px solid var(--border)',
              backgroundColor: 'var(--bg-surface)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            ASSIGNED TASKS — {tasks.length}
          </div>
          <div style={{ padding: 'var(--space-3)' }}>
            {tasks.length === 0 ? (
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  padding: 'var(--space-4)',
                  opacity: 0.6,
                  letterSpacing: '0.06em',
                }}
              >
                // no tasks
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    padding: 'var(--space-3)',
                    marginBottom: 'var(--space-2)',
                    backgroundColor: 'var(--bg-overlay)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                        wordBreak: 'break-word',
                        flex: 1,
                      }}
                    >
                      {task.summary || task.title || task.id}
                    </span>
                    <StatusBadge status={task.status} />
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      marginTop: 'var(--space-1)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {task.id}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            backgroundColor: 'var(--bg-base)',
          }}
        >
          <div
            style={{
              padding: '10px var(--space-4)',
              borderBottom: '1px solid var(--border)',
              backgroundColor: 'var(--bg-surface)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            EXECUTION LOG — {logs.length}
          </div>
          <div
            style={{
              padding: 'var(--space-4)',
              maxHeight: '320px',
              overflowY: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              lineHeight: 1.8,
            }}
          >
            {logs.length === 0 ? (
              <div
                style={{
                  color: 'var(--text-muted)',
                  opacity: 0.5,
                  letterSpacing: '0.06em',
                }}
              >
                // no logs
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} style={{ marginBottom: 'var(--space-1)' }}>
                  <span style={{ color: 'var(--text-muted)', userSelect: 'none' }}>
                    [{formatTime(log.createdAt)}]
                  </span>{' '}
                  <span style={{ color: 'var(--status-running)' }}>{log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
