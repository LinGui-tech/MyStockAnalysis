import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as userController from '../controllers/userController.js';

const router = express.Router();

// Public routes
router.post('/forgot-password', userController.forgotPassword);
router.post('/direct-password-reset', userController.directPasswordReset);

// All other routes require authentication
router.use(authMiddleware);

router.get('/profile', userController.getUserProfile);
router.put('/profile', userController.updateUserProfile);
router.post('/change-password', userController.changePassword);
router.get('/permissions', userController.getUserPermissions);
router.get('/list', userController.getUserList);

export default router;
