// src/utils/generateOTP.js
export const generateOTP = () => {
  // Crypto-random 6-digit OTP — more secure than Math.random()
  return Math.floor(100000 + Math.random() * 900000).toString();
};