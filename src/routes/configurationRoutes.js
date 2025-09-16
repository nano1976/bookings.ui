const express = require("express");
const upload = require("../middlewares/multer");
const router = express.Router();
const configurationController = require("../controllers/configurationController");
const authenticateToken = require("../middlewares/authMiddleware");
const validateSchema = require("../middlewares/validateSchema");
const {
  updateConfigurationParamsSchema,
  updateConfigurationBodySchema,
} = require("../validators/configurationSchema");

router.put(
  "/options/update/:organizerId",
  authenticateToken,
  validateSchema(updateConfigurationParamsSchema, "params"),
  validateSchema(updateConfigurationBodySchema, "body"),
  configurationController.updateOptions
);

router.put(
  "/information/update/:organizerId",
  authenticateToken,
  upload.single("logo"),
  configurationController.updateInformation
);

module.exports = router;
