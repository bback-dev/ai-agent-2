import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../index.js';

describe('GET /api/tasks', () => {
  it('전체 조회 → 200 + 배열', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('agentId 필터 → 해당 에이전트 task만 반환', async () => {
    const allRes = await request(app).get('/api/tasks');
    const firstAgentId = allRes.body[0].assignedAgentId;
    const filterRes = await request(app).get(`/api/tasks?agentId=${firstAgentId}`);
    expect(filterRes.status).toBe(200);
    filterRes.body.forEach(t => {
      expect(t.assignedAgentId).toBe(firstAgentId);
    });
  });
});

describe('PATCH /api/tasks/:id/status', () => {
  it('유효한 status 변경 → 200', async () => {
    const listRes = await request(app).get('/api/tasks');
    const firstId = listRes.body[0].id;
    const res = await request(app)
      .patch(`/api/tasks/${firstId}/status`)
      .send({ status: 'DONE' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('DONE');
  });

  it('존재하지 않는 task → 404', async () => {
    const res = await request(app)
      .patch('/api/tasks/nonexistent/status')
      .send({ status: 'DONE' });
    expect(res.status).toBe(404);
  });
});
