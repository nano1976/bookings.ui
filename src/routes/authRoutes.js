const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");
const validateSchema = require("../middlewares/validateSchema");
const authController = require("../controllers/authController");
const {
  loginBodySchema,
  changePasswordParamsSchema,
  changePasswordBodySchema,
  forgotPasswordBodySchema,
  resetPasswordParamsSchema,
  resetPasswordBodySchema,
} = require("../validators/authSchema");

// login
router.post(
  "/login",
  validateSchema(loginBodySchema, "body"),
  authController.login
);
// password change
router.put(
  "/changePassword/:userId",
  authenticateToken,
  validateSchema(changePasswordParamsSchema, "params"),
  validateSchema(changePasswordBodySchema, "body"),
  authController.changePassword
);
// forgot password
router.post(
  "/forgotPassword",
  validateSchema(forgotPasswordBodySchema, "body"),
  authController.forgotPassword
);
// reset password
router.put(
  "/resetPassword/:token",
  validateSchema(resetPasswordParamsSchema, "params"),
  validateSchema(resetPasswordBodySchema, "body"),
  authController.resetPassword
);

module.exports = router;
