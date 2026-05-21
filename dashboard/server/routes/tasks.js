import { Router } from 'express';
import { getAll, getById, updateStatus } from '../store/tasks.js';

const router = Router();

const VALID_STATUSES = ['PENDING', 'IN_PROGRESS', 'DONE', 'FAILED'];

// GET /api/tasks  또는  GET /api/tasks?agentId=xxx
router.get('/', (req, res) => {
  const { agentId } = req.query;
  res.json(getAll(agentId || null));
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const task = getById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// PATCH /api/tasks/:id/status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }
  const updated = updateStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
});

export default router;
