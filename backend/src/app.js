import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import membresRouter from './routes/membres.js';
import caisseRouter from './routes/caisse.js';
import cotisationsRouter from './routes/cotisations.js';
import auditRouter from './routes/audit.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

const app = express();

// CORS : toutes origines en dev, méthodes GET/POST, en-têtes requis par le contrat.
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'x-user-id', 'x-user-role'],
  })
);

app.use(express.json());

// Routes API
app.use('/api', healthRouter);
app.use('/api', membresRouter);
app.use('/api/caisse', caisseRouter);
app.use('/api', cotisationsRouter);
app.use('/api', auditRouter);

// 404 JSON + gestionnaire d'erreurs
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
