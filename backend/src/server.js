import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import shopsRouter from './routes/shops.js';
import jobsRouter from './routes/jobs.js';
import adminRouter from './routes/admin.js';
import agentRouter from './routes/agent.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'printease-backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/shops', shopsRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/agent', agentRouter);

app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({
    error: env.nodeEnv === 'production' ? 'Internal server error' : err.message,
  });
});

app.listen(env.port, () => {
  console.log(`PrintEase backend running on http://localhost:${env.port}`);
});
