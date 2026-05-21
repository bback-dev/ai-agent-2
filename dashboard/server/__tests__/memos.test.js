import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../index.js';

describe('GET /api/memos', () => {
  it('200 + 배열 반환', async () => {
    const res = await request(app).get('/api/memos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /api/memos', () => {
  it('정상 content → 201 + memo 반환', async () => {
    const res = await request(app)
      .post('/api/memos')
      .send({ content: '테스트 메모 내용' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.content).toBe('테스트 메모 내용');
    expect(res.body).toHaveProperty('createdAt');
  });

  it('빈 content → 400', async () => {
    const res = await request(app)
      .post('/api/memos')
      .send({ content: '' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('content 없음 → 400', async () => {
    const res = await request(app)
      .post('/api/memos')
      .send({});
    expect(res.status).toBe(400);
  });
});
