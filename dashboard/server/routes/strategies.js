import { Router } from 'express';
import { getAll, selectStrategy } from '../store/strategies.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(getAll());
});

router.post('/:id/select', (req, res) => {
  const updated = selectStrategy(req.params.id);
  if (!updated) return res.status(404).json({ error: 'Strategy not found' });
  res.json({ selected: updated, all: getAll() });
});

export default router;
