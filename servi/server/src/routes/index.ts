import { Router } from 'express';
import authRoutes from './auth.js';
import servicesRoutes from './services.js';
import invoicesRoutes from './invoices.js';
import usersRoutes from './users.js';
import * as invoicesController from '../controllers/invoicesController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes
router.use('/auth', authRoutes);

// Services routes
router.use('/services', servicesRoutes);

// Invoices routes
router.use('/invoices', invoicesRoutes);

// Users routes
router.use('/users', usersRoutes);

// Analytics routes
router.get('/analytics/summary', authenticate, invoicesController.getSpendingSummary);
router.get('/analytics/by-service', authenticate, invoicesController.getSpendingByService);

export default router;
