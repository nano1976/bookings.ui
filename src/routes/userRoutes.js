const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authenticateToken = require("../middlewares/authMiddleware");
const validateSchema = require("../middlewares/validateSchema");
const {
  getUsersSchema,
  addUserSchema,
  updateUserParamsSchema,
  updateUserBodySchema,
  deleteUserParamsSchema,
  deleteUserBodySchema,
} = require("../validators/userSchema");

router.post(
  "/getUsers",
  authenticateToken,
  validateSchema(getUsersSchema, "body"),
  userController.getUsers
);
router.post(
  "/",
  authenticateToken,
  validateSchema(addUserSchema, "body"),
  userController.addUser
);
router.put(
  "/:userId",
  authenticateToken,
  validateSchema(updateUserParamsSchema, "params"),
  validateSchema(updateUserBodySchema, "body"),
  userController.updateUser
);
router.patch(
  "/:userId",
  authenticateToken,
  validateSchema(deleteUserParamsSchema, "params"),
  validateSchema(deleteUserBodySchema, "body"),
  userController.deleteUser
);

module.exports = router;
