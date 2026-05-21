import { useState, useEffect } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';
import { getTasks, updateTaskStatus } from '../api/tasks.js';
import { getAgents } from '../api/agents.js';

const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'DONE', 'FAILED'];

const tableHeaderStyle = {
  fontFamily: 'var(--font-mono)',
  fontSize: '10px',
  fontWeight: 600,
  color: 'var(--text-muted)',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  padding: '8px 16px',
  textAlign: 'left',
  borderBottom: '1px solid var(--border)',
  whiteSpace: 'nowrap',
};

function TaskRow({ task, onStatusChange }) {
  const [hovered, setHovered] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(task.status);
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async () => {
    if (selectedStatus === task.status) return;
    setUpdating(true);
    try {
      await onStatusChange(task.id, selectedStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <tr
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: hovered ? 'var(--bg-hover)' : 'transparent',
        transition: 'background-color var(--transition-fast)',
      }}
    >
      <td style={{
        padding: '10px 16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-muted)',
        borderBottom: '1px solid var(--border)',
        whiteSpace: 'nowrap',
      }}>
        {task.id}
      </td>

      <td style={{
        padding: '10px 16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '12px',
        color: 'var(--text-primary)',
        borderBottom: '1px solid var(--border)',
        maxWidth: '300px',
      }}>
        {task.summary}
      </td>

      <td style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border)',
        whiteSpace: 'nowrap',
      }}>
        <StatusBadge status={task.status} />
      </td>

      <td style={{
        padding: '10px 16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--text-secondary)',
        borderBottom: '1px solid var(--border)',
        whiteSpace: 'nowrap',
      }}>
        {task.assignedAgentId || '—'}
      </td>

      <td style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border)',
        whiteSpace: 'nowrap',
      }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-overlay)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              padding: '3px 6px',
              cursor: 'pointer',
            }}
          >
            {TASK_STATUSES.map(s => (
              <option key={s} value={s} style={{ backgroundColor: 'var(--bg-surface)' }}>{s}</option>
            ))}
          </select>
          <button
            onClick={handleUpdate}
            disabled={updating || selectedStatus === task.status}
            style={{
              padding: '3px 8px',
              backgroundColor: 'var(--accent-dim)',
              border: '1px solid var(--border-accent)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--accent)',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              cursor: updating || selectedStatus === task.status ? 'not-allowed' : 'pointer',
              opacity: updating || selectedStatus === task.status ? 0.5 : 1,
              letterSpacing: '0.08em',
            }}
          >
            SET
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [filterAgentId, setFilterAgentId] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTasks = async (agentId) => {
    try {
      const data = await getTasks(agentId || null);
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks('');
    getAgents().then(setAgents).catch(console.error);
  }, []);

  const handleFilterChange = (e) => {
    const val = e.target.value;
    setFilterAgentId(val);
    fetchTasks(val);
  };

  const handleStatusChange = async (id, status) => {
    await updateTaskStatus(id, status);
    await fetchTasks(filterAgentId);
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 'var(--space-8)',
      }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '28px',
            fontWeight: 800,
            letterSpacing: '-0.01em',
            color: 'var(--text-primary)',
          }}>
            TASKS
          </h1>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-muted)',
            marginTop: 'var(--space-2)',
            letterSpacing: '0.08em',
          }}>
            {tasks.length} TASKS {filterAgentId ? `(FILTERED: ${filterAgentId})` : '(ALL)'}
          </p>
        </div>

        <select
          value={filterAgentId}
          onChange={handleFilterChange}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            padding: '6px 12px',
            cursor: 'pointer',
            letterSpacing: '0.06em',
          }}
        >
          <option value="">ALL AGENTS</option>
          {agents.map(a => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '13px' }}>
          LOADING...
        </div>
      ) : tasks.length === 0 ? (
        <div style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          fontSize: '13px',
          textAlign: 'center',
          padding: 'var(--space-12)',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-md)',
        }}>
          NO TASKS FOUND
        </div>
      ) : (
        <div style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-card)',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-surface)' }}>
                <th style={tableHeaderStyle}>TASK ID</th>
                <th style={tableHeaderStyle}>SUMMARY</th>
                <th style={tableHeaderStyle}>STATUS</th>
                <th style={tableHeaderStyle}>AGENT</th>
                <th style={tableHeaderStyle}>CHANGE</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <TaskRow key={task.id} task={task} onStatusChange={handleStatusChange} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
