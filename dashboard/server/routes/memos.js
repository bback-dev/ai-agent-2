import { Router } from 'express';
import { getAll, addMemo } from '../store/memos.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(getAll());
});

router.post('/', (req, res) => {
  const { content } = req.body;
  try {
    const memo = addMemo(content);
    res.status(201).json(memo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
