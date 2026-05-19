// src/validators/auth.validator.js
import Joi from "joi";

export const sendOTPSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{9,14}$/)
    .required()
    .messages({ "string.pattern.base": "Invalid phone number format" }),
});

export const verifyOTPSchema = Joi.object({
  phone: Joi.string().required(),
  otp: Joi.string().length(6).required(),
});

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{9,14}$/)
    .required(),
  password: Joi.string().min(6).required(),
  email: Joi.string().email().optional(),
  // for drivers
  vehicleType: Joi.string().valid("bike", "auto", "cab").optional(),
});

export const loginSchema = Joi.object({
  phone: Joi.string().required(),
  password: Joi.string().required(),
});

// Middleware factory
export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const messages = error.details.map((d) => d.message);
    return res.status(400).json({ success: false, errors: messages });
  }
  next();
};


// export const validate = (schema) => {
//   return function validate(req, res, next) {  // named function, not arrow
//     const { error } = schema.validate(req.body, { abortEarly: false });
//     if (error) {
//       const messages = error.details.map((d) => d.message);
//       return res.status(400).json({ success: false, errors: messages });
//     }
//     return next();  // explicit return
//   };
// };
