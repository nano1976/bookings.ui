const express = require("express");
const router = express.Router();

const unavailableTimeController = require("../controllers/unavailableTimeController");
const authenticateToken = require("../middlewares/authMiddleware");
const validateSchema = require("../middlewares/validateSchema");

const {
  addUnavailableTimeSchema,
  deleteUnavailableTimeParamsSchema,
  deleteUnavailableTimeBodySchema,
} = require("../validators/unavailableTimeSchema");

router.post(
  "/",
  authenticateToken,
  // validateSchema(addUnavailableTimeSchema, "body"),
  unavailableTimeController.addUnavailableTime
);
router.post(
  "/bulk",
  authenticateToken,
  // validateSchema(addUnavailableTimeSchema, "body"),
  unavailableTimeController.addBulkUnavailableFromSchedule
);
router.post(
  "/remove/:unavailableTimeId",
  authenticateToken,
  // validateSchema(deleteUnavailableTimeParamsSchema, "params"),
  // validateSchema(deleteUnavailableTimeBodySchema, "body"),
  unavailableTimeController.deleteUnavailableTime
);

module.exports = router;
