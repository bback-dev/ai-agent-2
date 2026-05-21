import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import agentsRouter from './routes/agents.js';
import tasksRouter from './routes/tasks.js';
import logsRouter from './routes/logs.js';
import memosRouter from './routes/memos.js';
import strategiesRouter from './routes/strategies.js';
import dashboardRouter from './routes/dashboard.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/agents', agentsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/logs', logsRouter);
app.use('/api/memos', memosRouter);
app.use('/api/strategies', strategiesRouter);
app.use('/api/dashboard', dashboardRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.use(errorHandler);

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
