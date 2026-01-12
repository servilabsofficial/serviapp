import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as invoicesController from '../controllers/invoicesController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get(
  '/',
  validate([
    query('serviceId').optional().isUUID().withMessage('Invalid service ID'),
    query('isPaid').optional().isBoolean().withMessage('isPaid must be a boolean'),
    query('startDate').optional().isISO8601().withMessage('Invalid start date'),
    query('endDate').optional().isISO8601().withMessage('Invalid end date'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
  ]),
  invoicesController.getInvoices
);

router.get('/upcoming', invoicesController.getUpcomingInvoices);

router.get('/overdue', invoicesController.getOverdueInvoices);

router.get(
  '/:id',
  validate([param('id').isUUID().withMessage('Invalid invoice ID')]),
  invoicesController.getInvoice
);

router.post(
  '/',
  validate([
    body('serviceId').isUUID().withMessage('Invalid service ID'),
    body('amount')
      .isFloat({ min: 0 })
      .withMessage('Amount must be a positive number'),
    body('dueDate').isISO8601().withMessage('Invalid due date'),
    body('period')
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Period must be between 1 and 50 characters'),
  ]),
  invoicesController.createInvoice
);

router.put(
  '/:id',
  validate([
    param('id').isUUID().withMessage('Invalid invoice ID'),
    body('amount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Amount must be a positive number'),
    body('dueDate').optional().isISO8601().withMessage('Invalid due date'),
    body('period')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Period must be between 1 and 50 characters'),
  ]),
  invoicesController.updateInvoice
);

router.delete(
  '/:id',
  validate([param('id').isUUID().withMessage('Invalid invoice ID')]),
  invoicesController.deleteInvoice
);

router.patch(
  '/:id/pay',
  validate([param('id').isUUID().withMessage('Invalid invoice ID')]),
  invoicesController.markAsPaid
);

export default router;
