import { Router } from 'express';
import { getAll, getById, updateStatus, addSubscriber, removeSubscriber } from '../store/agents.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(getAll());
});

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  res.write(`data: ${JSON.stringify(getAll())}\n\n`);

  addSubscriber(res);

  const heartbeat = setInterval(() => {
    res.write(`data: ${JSON.stringify(getAll())}\n\n`);
  }, 30000);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeSubscriber(res);
  });
});

router.get('/:id', (req, res) => {
  const agent = getById(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });
  res.json(agent);
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['IDLE', 'RUNNING', 'ERROR'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }
  const updated = updateStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: 'Agent not found' });
  res.json(updated);
});

export default router;
