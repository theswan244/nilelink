import express from 'express';
import cors from 'cors';
import { config } from '@nilelink/config';
import inventoryRoutes from './routes/inventory.routes';

const app = express();

app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'inventory-service' });
});

// Routes
app.use('/api/v1/inventory', inventoryRoutes);

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: config.env === 'production' ? 'Internal server error' : err.message,
    },
  });
});

const PORT = process.env.PORT || 4005;

app.listen(PORT, () => {
  console.log(`📊 Inventory Service running on port ${PORT}`);
  console.log(`📊 Environment: ${config.env}`);
});

