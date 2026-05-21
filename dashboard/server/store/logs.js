const logsArray = [
  { id: 'log-001', agentId: 'orchestrator', message: 'Work session started: dashboard-plan', createdAt: '2026-05-21T06:00:00.000Z' },
  { id: 'log-002', agentId: 'architect', message: 'Project structure initialized at dashboard/', createdAt: '2026-05-21T06:05:00.000Z' },
  { id: 'log-003', agentId: 'server-developer', message: 'Express server created on port 3001', createdAt: '2026-05-21T06:10:00.000Z' },
  { id: 'log-004', agentId: 'frontend-developer', message: 'Vite + React client scaffold complete', createdAt: '2026-05-21T06:15:00.000Z' },
  { id: 'log-005', agentId: 'server-developer', message: 'agents store initialized with 12 entries from state file', createdAt: '2026-05-21T06:20:00.000Z' },
  { id: 'log-006', agentId: 'orchestrator', message: 'Wave 2 parallel execution started (6 tasks)', createdAt: '2026-05-21T06:22:00.000Z' },
];

export function getAll(agentId) {
  if (agentId) return logsArray.filter(l => l.agentId === agentId);
  return [...logsArray];
}

export function getLatest() {
  return logsArray[logsArray.length - 1] || null;
}

export function addLog(agentId, message) {
  const entry = {
    id: `log-${Date.now()}`,
    agentId,
    message,
    createdAt: new Date().toISOString(),
  };
  logsArray.push(entry);
  return entry;
}
