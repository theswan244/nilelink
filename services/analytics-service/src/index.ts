import { config } from '@nilelink/config';
import { db } from '@nilelink/db';
import { errorHandler, requestLogger } from '@nilelink/shared';
import cors from 'cors';
import express from 'express';

import analyticsRoutes from './routes/analytics';
import dashboardsRoutes from './routes/dashboards';
import exportsRoutes from './routes/exports';
import reportsRoutes from './routes/reports';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Routes
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/dashboards', dashboardsRoutes);
app.use('/api/v1/exports', exportsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'analytics-service' });
});

// Error handling
app.use(errorHandler);

const PORT = config.port || 3007;

app.listen(PORT, () => {
  console.log(`Analytics service running on port ${PORT}`);
});

export default app;
