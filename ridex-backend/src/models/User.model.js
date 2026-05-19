// src/models/User.model.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      unique: true,
      match: [/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'],
    },
    email: {
      type: String,
      lowercase: true,
      sparse: true,  // allows multiple nulls — not all users give email
      match: [/\S+@\S+\.\S+/, 'Invalid email'],
    },
    password: {
      type: String,
      minlength: 6,
      select: false,  // NEVER returned in queries unless explicitly asked
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    profilePhoto: {
      type: String,  // Cloudinary URL later
      default: null,
    },
    refreshToken: {
      type: String,
      select: false,  // never leak this
    },
  },
  { timestamps: true }
);

// Hash password before saving — only if it was modified
// ✅ Mongoose 9 way — no next parameter
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Instance method: compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);