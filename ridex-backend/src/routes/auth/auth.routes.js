// src/routes/auth/auth.routes.js
import express from 'express';
import {
  sendOTPHandler,
  verifyOTPHandler,
  register,
  login,
  refreshAccessToken,
  logout,
} from '../../controllers/auth.controller.js';
import { validate, sendOTPSchema, verifyOTPSchema, registerSchema, loginSchema } from '../../validators/auth.validator.js';
import { verifyToken } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/send-otp', validate(sendOTPSchema), sendOTPHandler);
router.post('/verify-otp', validate(verifyOTPSchema), verifyOTPHandler);
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refreshAccessToken);
router.post('/logout', logout);

// Protected test route
router.get('/me', verifyToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;