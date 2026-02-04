import express from 'express';
import * as authController from '../controllers/authController.js';
import { validate, userRegistrationValidation, userLoginValidation } from '../validators/inputValidation.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', userRegistrationValidation, validate, authController.register);
router.post('/login', userLoginValidation, validate, authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authMiddleware, authController.logout);

export default router;
