// src/models/OTP.model.js
import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  otp: { type: String, required: true },
  expiresAt: {
    type: Date,
    required: true,
    // Auto-delete document after expiry — MongoDB TTL index
    index: { expires: 0 },
  },
  used: { type: Boolean, default: false },
});

export const OTP = mongoose.model('OTP', otpSchema);