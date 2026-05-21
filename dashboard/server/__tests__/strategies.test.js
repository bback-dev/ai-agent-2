import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../index.js';

describe('GET /api/strategies', () => {
  it('200 + 배열 반환', async () => {
    const res = await request(app).get('/api/strategies');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('초기 상태에서 1개만 selected:true', async () => {
    const res = await request(app).get('/api/strategies');
    const selected = res.body.filter(s => s.selected);
    expect(selected.length).toBe(1);
  });
});

describe('POST /api/strategies/:id/select', () => {
  it('선택 후 해당 전략만 selected:true', async () => {
    const listRes = await request(app).get('/api/strategies');
    const nonSelected = listRes.body.find(s => !s.selected);

    const res = await request(app)
      .post(`/api/strategies/${nonSelected.id}/select`);
    expect(res.status).toBe(200);

    const afterRes = await request(app).get('/api/strategies');
    const selectedAfter = afterRes.body.filter(s => s.selected);
    expect(selectedAfter.length).toBe(1);
    expect(selectedAfter[0].id).toBe(nonSelected.id);
  });

  it('존재하지 않는 전략 → 404', async () => {
    const res = await request(app)
      .post('/api/strategies/nonexistent/select');
    expect(res.status).toBe(404);
  });
});
