import { Router } from 'express';
import { body } from 'express-validator';
import * as usersController from '../controllers/usersController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/profile', usersController.getProfile);

router.patch(
  '/profile',
  validate([
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('language')
      .optional()
      .isIn(['es', 'en', 'pt'])
      .withMessage('Language must be es, en, or pt'),
  ]),
  usersController.updateProfile
);

router.post(
  '/change-password',
  validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ]),
  usersController.changePassword
);

export default router;
