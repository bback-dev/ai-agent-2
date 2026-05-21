import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../index.js';

describe('GET /api/agents', () => {
  it('200 응답 + 배열 반환', async () => {
    const res = await request(app).get('/api/agents');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('각 에이전트는 필수 필드를 포함', async () => {
    const res = await request(app).get('/api/agents');
    const agent = res.body[0];
    expect(agent).toHaveProperty('id');
    expect(agent).toHaveProperty('name');
    expect(agent).toHaveProperty('role');
    expect(agent).toHaveProperty('status');
    expect(['IDLE', 'RUNNING', 'ERROR']).toContain(agent.status);
  });
});

describe('GET /api/agents/:id', () => {
  it('존재하는 ID → 200', async () => {
    const listRes = await request(app).get('/api/agents');
    const firstId = listRes.body[0].id;
    const res = await request(app).get(`/api/agents/${firstId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(firstId);
  });

  it('존재하지 않는 ID → 404', async () => {
    const res = await request(app).get('/api/agents/nonexistent-id');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/agents/:id/status', () => {
  it('유효한 status → 200 + 업데이트된 에이전트 반환', async () => {
    const listRes = await request(app).get('/api/agents');
    const firstId = listRes.body[0].id;
    const res = await request(app)
      .patch(`/api/agents/${firstId}/status`)
      .send({ status: 'RUNNING' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('RUNNING');
  });

  it('잘못된 status → 400', async () => {
    const listRes = await request(app).get('/api/agents');
    const firstId = listRes.body[0].id;
    const res = await request(app)
      .patch(`/api/agents/${firstId}/status`)
      .send({ status: 'INVALID_STATUS' });
    expect(res.status).toBe(400);
  });
});
