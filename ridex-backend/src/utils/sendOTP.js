// src/utils/sendOTP.js
export const sendOTP = async (phone, otp) => {
  // DEV: log to console. PROD: swap with Twilio
  if (process.env.NODE_ENV === 'development') {
    console.log(`📱 OTP for ${phone}: ${otp}`);
    return;
  }
  // TODO: Twilio integration in Phase 7
  // await twilioClient.messages.create({ to: phone, body: `Your RideX OTP: ${otp}` });
};