import { Router } from 'express';
import { getAll as getAgents, hasErrorAgent } from '../store/agents.js';
import { countByStatus } from '../store/tasks.js';
import { getLatest as getLatestLog } from '../store/logs.js';
import { getSelected } from '../store/strategies.js';

const router = Router();

router.get('/summary', (req, res) => {
  const agents = getAgents();
  const latestLog = getLatestLog();
  const selectedStrategy = getSelected();

  res.json({
    agentCount: agents.length,
    inProgressCount: countByStatus('IN_PROGRESS'),
    latestLog: latestLog ? { message: latestLog.message, agentId: latestLog.agentId, createdAt: latestLog.createdAt } : null,
    selectedStrategy: selectedStrategy ? { name: selectedStrategy.name, id: selectedStrategy.id } : null,
    hasError: hasErrorAgent(),
  });
});

export default router;
