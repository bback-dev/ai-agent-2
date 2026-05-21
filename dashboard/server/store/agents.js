import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_FILE_PATH = path.resolve(__dirname, '../../../.omo/runtime/agent-states.json');

const subscribers = new Set();
const agentsMap = new Map();

function loadFromFile() {
  try {
    const raw = fs.readFileSync(STATE_FILE_PATH, 'utf8');
    const data = JSON.parse(raw);
    data.agents.forEach(agent => agentsMap.set(agent.id, { ...agent }));
    console.log(`[agents] Loaded ${agentsMap.size} agents from state file`);
  } catch (err) {
    console.warn('[agents] State file not found or invalid, using fallback dummy data');
    loadFallback();
  }
}

function loadFallback() {
  const fallback = [
    { id: 'orchestrator', name: '오케스트레이터', role: 'orchestrator', status: 'IDLE', currentTask: null, lastRunAt: null },
    { id: 'planner', name: '플래너', role: 'planner', status: 'IDLE', currentTask: null, lastRunAt: null },
    { id: 'architect', name: '아키텍트', role: 'architect', status: 'IDLE', currentTask: null, lastRunAt: null },
    { id: 'frontend-developer', name: '프론트엔드개발자', role: 'frontend-developer', status: 'IDLE', currentTask: null, lastRunAt: null },
    { id: 'server-developer', name: '서버개발자', role: 'server-developer', status: 'RUNNING', currentTask: 'Task 003 구현 중', lastRunAt: null },
  ];
  fallback.forEach(a => agentsMap.set(a.id, a));
}

function notifySubscribers() {
  const data = JSON.stringify(getAll());
  subscribers.forEach(res => {
    res.write(`data: ${data}\n\n`);
  });
}

function watchStateFile() {
  try {
    fs.watch(STATE_FILE_PATH, (eventType) => {
      if (eventType === 'change') {
        try {
          const raw = fs.readFileSync(STATE_FILE_PATH, 'utf8');
          const data = JSON.parse(raw);
          data.agents.forEach(agent => agentsMap.set(agent.id, { ...agent }));
          console.log('[agents] State file changed, notifying subscribers');
          notifySubscribers();
        } catch (err) {
          console.error('[agents] Error reading updated state file:', err.message);
        }
      }
    });
    console.log('[agents] Watching state file for changes');
  } catch (err) {
    console.warn('[agents] Cannot watch state file:', err.message);
  }
}

loadFromFile();
watchStateFile();

export function getAll() {
  return Array.from(agentsMap.values());
}

export function getById(id) {
  return agentsMap.get(id) || null;
}

export function updateStatus(id, status) {
  const agent = agentsMap.get(id);
  if (!agent) return null;
  const updated = {
    ...agent,
    status,
    lastRunAt: status === 'IDLE' ? new Date().toISOString() : agent.lastRunAt,
  };
  agentsMap.set(id, updated);
  notifySubscribers();
  return updated;
}

export function hasErrorAgent() {
  return Array.from(agentsMap.values()).some(a => a.status === 'ERROR');
}

export function addSubscriber(res) {
  subscribers.add(res);
}

export function removeSubscriber(res) {
  subscribers.delete(res);
}
