import { v4 as uuidv4 } from 'uuid';

const tasksMap = new Map();

const DUMMY_TASKS = [
  { id: 'task-001', summary: '프로젝트 초기 설정 및 의존성 설치', status: 'DONE', assignedAgentId: 'architect' },
  { id: 'task-002', summary: 'Agent 도메인 모델 정의 및 스토어 구현', status: 'DONE', assignedAgentId: 'server-developer' },
  { id: 'task-003', summary: '디자인 시스템 토큰 및 글로벌 CSS 작성', status: 'IN_PROGRESS', assignedAgentId: 'frontend-developer' },
  { id: 'task-004', summary: 'SSE 엔드포인트 및 fs.watch 연동', status: 'PENDING', assignedAgentId: 'server-developer' },
  { id: 'task-005', summary: '에이전트 카드 페이지 UI 구현', status: 'PENDING', assignedAgentId: 'frontend-developer' },
  { id: 'task-006', summary: 'API 통합 테스트 작성 (Vitest + Supertest)', status: 'PENDING', assignedAgentId: 'test-writer' },
  { id: 'task-007', summary: '전체 연동 확인 및 더미 데이터 보강', status: 'PENDING', assignedAgentId: 'qa-engineer' },
];

DUMMY_TASKS.forEach(t => tasksMap.set(t.id, t));

export function getAll(agentId) {
  const all = Array.from(tasksMap.values());
  if (agentId) return all.filter(t => t.assignedAgentId === agentId);
  return all;
}

export function getById(id) {
  return tasksMap.get(id) || null;
}

export function updateStatus(id, status) {
  const task = tasksMap.get(id);
  if (!task) return null;
  const updated = { ...task, status };
  tasksMap.set(id, updated);
  return updated;
}

export function countByStatus(status) {
  return Array.from(tasksMap.values()).filter(t => t.status === status).length;
}
