import { Router } from 'express';
import { body, param } from 'express-validator';
import * as servicesController from '../controllers/servicesController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

const serviceTypes = ['ELECTRICITY', 'WATER', 'GAS', 'INTERNET', 'PHONE', 'OTHER'];

router.get('/', servicesController.getServices);

router.get('/all', servicesController.getAllServices);

router.get(
  '/:id',
  validate([param('id').isUUID().withMessage('Invalid service ID')]),
  servicesController.getService
);

router.get(
  '/:id/stats',
  validate([param('id').isUUID().withMessage('Invalid service ID')]),
  servicesController.getServiceStats
);

router.post(
  '/',
  validate([
    body('name')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters'),
    body('type')
      .isIn(serviceTypes)
      .withMessage(`Type must be one of: ${serviceTypes.join(', ')}`),
    body('provider')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Provider must be between 1 and 100 characters'),
    body('accountNumber')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Account number must be at most 50 characters'),
  ]),
  servicesController.createService
);

router.put(
  '/:id',
  validate([
    param('id').isUUID().withMessage('Invalid service ID'),
    body('name')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters'),
    body('type')
      .optional()
      .isIn(serviceTypes)
      .withMessage(`Type must be one of: ${serviceTypes.join(', ')}`),
    body('provider')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Provider must be between 1 and 100 characters'),
    body('accountNumber')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Account number must be at most 50 characters'),
  ]),
  servicesController.updateService
);

router.delete(
  '/:id',
  validate([param('id').isUUID().withMessage('Invalid service ID')]),
  servicesController.deleteService
);

export default router;
