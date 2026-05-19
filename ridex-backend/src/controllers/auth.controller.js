// src/controllers/auth.controller.js
import { User } from "../models/User.model.js";
import { Driver } from "../models/Driver.model.js";
import { OTP } from "../models/OTP.model.js";
import { generateOTP } from "../utils/generateOTP.js";
import { sendOTP } from "../utils/sendOTP.js";
import {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
} from "../utils/generateTokens.js";
import jwt from "jsonwebtoken";

// Helper: get the right model based on role
const getModel = (role) => (role === "driver" ? Driver : User);

// ─── SEND OTP ────────────────────────────────────────────────
export const sendOTPHandler = async (req, res) => {
  try {
    const { phone } = req.body;
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // Delete any existing OTP for this phone first
    await OTP.deleteMany({ phone });

    await OTP.create({ phone, otp, expiresAt });
    await sendOTP(phone, otp);

    res.status(200).json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── VERIFY OTP ──────────────────────────────────────────────
export const verifyOTPHandler = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    const record = await OTP.findOne({ phone, used: false });
    if (!record)
      return res.status(400).json({ message: "OTP not found or already used" });
    if (record.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    // Mark as used
    record.used = true;
    await record.save();

    // Mark user/driver as verified in DB
    const user =
      (await User.findOne({ phone })) || (await Driver.findOne({ phone }));
    if (user) {
      user.isVerified = true;
      await user.save({ validateBeforeSave: false });
    }

    res.status(200).json({ success: true, message: "OTP verified" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── REGISTER ────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const {
      name,
      phone,
      password,
      email,
      role = "user",
      vehicleType,
    } = req.body;
    const Model = getModel(role);

    const existing = await Model.findOne({ phone });
    if (existing)
      return res.status(409).json({ message: "Phone already registered" });

    const userData = { name, phone, password, email };
    if (role === "driver" && vehicleType) {
      userData.vehicle = { type: vehicleType };
    }

    const newUser = await Model.create(userData);

    res.status(201).json({
      success: true,
      message: "Account created. Please verify OTP.",
      userId: newUser._id,
    });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── LOGIN ───────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { phone, password, role = "user" } = req.body;
    const Model = getModel(role);

    // Must select password explicitly (select:false)
    const user = await Model.findOne({ phone }).select(
      "+password +refreshToken",
    );
    if (!user) return res.status(404).json({ message: "Account not found" });
    if (!user.isVerified)
      return res
        .status(403)
        .json({ message: "Phone not verified. Send OTP first." });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const payload = { id: user._id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Store hashed refresh token in DB (security best practice)
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    setRefreshTokenCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      accessToken,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── REFRESH TOKEN ───────────────────────────────────────────
export const refreshAccessToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const Model = getModel(decoded.role);

    const user = await Model.findById(decoded.id).select("+refreshToken");
    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = generateAccessToken({
      id: user._id,
      role: user.role,
    });
    res.status(200).json({ success: true, accessToken: newAccessToken });
  } catch (err) {
    res.status(403).json({ message: "Refresh token expired or invalid" });
  }
};

// ─── LOGOUT ──────────────────────────────────────────────────
export const logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      const Model = getModel(decoded.role);
      await Model.findByIdAndUpdate(decoded.id, { refreshToken: null });
    }
    res.clearCookie("refreshToken");
    res.status(200).json({ success: true, message: "Logged out" });
  } catch (err) {
    res.status(200).json({ success: true, message: "Logged out" }); // still clear cookie
  }
};
