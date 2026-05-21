import { Router } from 'express';
import { getAll, getLatest } from '../store/logs.js';

const router = Router();

// GET /api/logs/latest — must be before /:agentId to avoid conflict
router.get('/latest', (req, res) => {
  const log = getLatest();
  if (!log) return res.status(404).json({ error: 'No logs found' });
  res.json(log);
});

// GET /api/logs  또는  GET /api/logs?agentId=xxx
router.get('/', (req, res) => {
  const { agentId } = req.query;
  res.json(getAll(agentId || null));
});

export default router;
