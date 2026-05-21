import { useState, useEffect, useRef } from 'react';
import { getLogs } from '../api/logs.js';
import { getMemos, addMemo } from '../api/memos.js';
import { getAgents } from '../api/agents.js';

function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString('ko-KR', { hour12: false });
  } catch {
    return '??:??:??';
  }
}

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [memos, setMemos] = useState([]);
  const [agents, setAgents] = useState([]);
  const [filterAgentId, setFilterAgentId] = useState('');
  const [memoContent, setMemoContent] = useState('');
  const [memoError, setMemoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const logEndRef = useRef(null);

  const fetchLogs = async (agentId) => {
    try {
      const data = await getLogs(agentId || null);
      setLogs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMemos = async () => {
    try {
      const data = await getMemos();
      setMemos(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLogs('');
    fetchMemos();
    getAgents().then(setAgents).catch(console.error);
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleFilterChange = (e) => {
    const val = e.target.value;
    setFilterAgentId(val);
    fetchLogs(val);
  };

  const handleAddMemo = async (e) => {
    e.preventDefault();
    if (!memoContent.trim()) {
      setMemoError('메모 내용을 입력하세요');
      return;
    }
    setSubmitting(true);
    setMemoError('');
    try {
      await addMemo(memoContent.trim());
      setMemoContent('');
      await fetchMemos();
    } catch (err) {
      setMemoError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '28px',
          fontWeight: 800,
          letterSpacing: '-0.01em',
        }}>
          LOGS / MEMO
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-4)', height: 'calc(100vh - 200px)' }}>

        <div style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#080d08',
        }}>
          <div style={{
            padding: '10px 16px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface)',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.1em',
            }}>
              EXECUTION LOG — {logs.length} ENTRIES
            </span>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--text-muted)',
                letterSpacing: '0.1em',
              }}>
                FILTER:
              </span>
              <select
                value={filterAgentId}
                onChange={handleFilterChange}
                style={{
                  backgroundColor: 'var(--bg-overlay)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  padding: '3px 8px',
                  cursor: 'pointer',
                }}
              >
                <option value="">ALL</option>
                {agents.map(a => (
                  <option key={a.id} value={a.id}>{a.id}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: 'var(--space-4)',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            lineHeight: 1.8,
          }}>
            {logs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', opacity: 0.5 }}>// no logs</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} style={{ marginBottom: 'var(--space-1)' }}>
                  <span style={{ color: 'var(--text-muted)', userSelect: 'none' }}>
                    [{formatTime(log.createdAt)}]
                  </span>
                  {' '}
                  <span style={{ color: 'var(--accent)', opacity: 0.8 }}>
                    [{log.agentId}]
                  </span>
                  {' '}
                  <span style={{ color: '#a8d8a8' }}>
                    {log.message}
                  </span>
                </div>
              ))
            )}
            <div ref={logEndRef} />
          </div>
        </div>

        <div style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-card)',
        }}>
          <div style={{
            padding: '10px 16px',
            borderBottom: '1px solid var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.1em',
            }}>
              MEMOS — {memos.length}
            </span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-4)' }}>
            {memos.length === 0 ? (
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--text-muted)',
                opacity: 0.5,
              }}>
                // no memos yet
              </div>
            ) : (
              memos.map((memo) => (
                <div key={memo.id} style={{
                  marginBottom: 'var(--space-3)',
                  padding: 'var(--space-3)',
                  backgroundColor: 'var(--bg-overlay)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                }}>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                    lineHeight: 1.6,
                  }}>
                    {memo.content}
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    color: 'var(--text-muted)',
                    marginTop: 'var(--space-2)',
                  }}>
                    {formatTime(memo.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddMemo}
            style={{
              padding: 'var(--space-4)',
              borderTop: '1px solid var(--border)',
            }}
          >
            <label
              htmlFor="memo-content"
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--text-muted)',
                letterSpacing: '0.1em',
                marginBottom: 'var(--space-2)',
              }}
            >
              NEW MEMO
            </label>
            <textarea
              id="memo-content"
              value={memoContent}
              onChange={(e) => {
                setMemoContent(e.target.value);
                if (e.target.value.trim()) setMemoError('');
              }}
              placeholder="메모 입력..."
              rows={3}
              style={{
                width: '100%',
                backgroundColor: 'var(--bg-overlay)',
                border: memoError ? '1px solid var(--status-error)' : '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                padding: 'var(--space-3)',
                resize: 'vertical',
                minHeight: '72px',
                boxSizing: 'border-box',
              }}
            />
            {memoError && (
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--status-error)',
                marginTop: 'var(--space-1)',
                letterSpacing: '0.06em',
              }}>
                ⚠ {memoError}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: 'var(--space-2)',
                width: '100%',
                padding: '6px',
                backgroundColor: 'var(--accent-dim)',
                border: '1px solid var(--border-accent)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--accent)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.6 : 1,
                letterSpacing: '0.1em',
              }}
            >
              {submitting ? 'SAVING...' : 'ADD MEMO'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
