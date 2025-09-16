const Joi = require("joi");

const { positiveIntegerSchema } = require("./commons");

const email = Joi.string();
// .email({ tlds: { allow: false } })
// .required()
// .messages({
//   "string.empty": "Email is required",
//   "string.email": "Email must be a valid email",
// });

const passwordSchema = Joi.string();
// .min(8)
// .max(45)
// .pattern(/[A-Z]/, "uppercase letter")
// .pattern(/[a-z]/, "lowercase letter")
// .pattern(/[0-9]/, "number")
// .pattern(/[!@#$%^&*()_\-+=<>?/[\]{}|~]/, "special character")
// .required()
// .messages({
//   "string.empty": "Password is required.",
//   "string.min": "Password must be at least 8 characters long.",
//   "string.pattern.name": "Password must contain at least one {#name}.",
// });

const loginBodySchema = Joi.object({
  email,
  password: passwordSchema,
});

const changePasswordBodySchema = Joi.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
  confirmPassword: passwordSchema,
});

const changePasswordParamsSchema = Joi.object({
  userId: positiveIntegerSchema.required(),
});

const forgotPasswordBodySchema = Joi.object({
  email,
});

const resetPasswordParamsSchema = Joi.object({
  token: Joi.string().length(64).hex().required(),
});

const resetPasswordBodySchema = Joi.object({
  newPassword: passwordSchema,
  confirmPassword: passwordSchema,
});

module.exports = {
  loginBodySchema,
  changePasswordParamsSchema,
  changePasswordBodySchema,
  forgotPasswordBodySchema,
  resetPasswordParamsSchema,
  resetPasswordBodySchema,
};
