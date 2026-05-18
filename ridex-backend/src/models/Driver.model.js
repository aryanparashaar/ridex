// src/models/Driver.model.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, lowercase: true, sparse: true },
    password: { type: String, minlength: 6, select: false },
    role: { type: String, default: 'driver', immutable: true },

    isVerified: { type: Boolean, default: false },   // OTP verified
    isApproved: { type: Boolean, default: false },   // Admin approved
    isActive: { type: Boolean, default: true },
    isOnline: { type: Boolean, default: false },

    vehicle: {
      type: { type: String, enum: ['bike', 'auto', 'cab'], required: true },
      model: String,
      plateNumber: { type: String, uppercase: true },
      color: String,
    },

    licenseNumber: { type: String, select: false },
    profilePhoto: { type: String, default: null },

    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

// 2dsphere index — required for geo queries (finding nearby drivers)
driverSchema.index({ currentLocation: '2dsphere' });

driverSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

driverSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const Driver = mongoose.model('Driver', driverSchema);