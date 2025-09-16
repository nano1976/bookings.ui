const express = require("express");
const router = express.Router();

const validateSchema = require("../middlewares/validateSchema");
const {
  addOrganizerBodySchema,
  addOrganizerSportParamsSchema,
  deleteOrganizerParamsSchema,
  getOrganizerParamsSchema,
  updateOrganizerBodySchema,
  updateOrganizerParamsSchema,
  updateOrganizerSportBodySchema,
  updateOrganizerSportParamsSchema,
} = require("../validators/organizerSchema");
const organizerController = require("../controllers/organizerController");
const authenticateToken = require("../middlewares/authMiddleware");

router.post("/", authenticateToken, organizerController.getOrganizers);
router.post(
  "/add",
  authenticateToken,
  validateSchema(addOrganizerBodySchema, "body"),
  organizerController.addOrganizer
);
router.put(
  "/:organizerId",
  authenticateToken,
  validateSchema(updateOrganizerParamsSchema, "params"),
  validateSchema(updateOrganizerBodySchema, "body"),
  organizerController.updateOrganizer
);
router.post(
  "/:organizerId",
  authenticateToken,
  validateSchema(deleteOrganizerParamsSchema, "params"),
  organizerController.deleteOrganizer
);
router.post(
  "/sports/:organizerId",
  authenticateToken,
  validateSchema(addOrganizerSportParamsSchema, "params"),
  validateSchema(updateOrganizerSportBodySchema, "body"),
  organizerController.addOrganizerSport
);
router.put(
  "/sports/:organizersSportsId",
  authenticateToken,
  validateSchema(updateOrganizerSportParamsSchema, "params"),
  validateSchema(updateOrganizerSportBodySchema, "body"),
  organizerController.updateOrganizerSport
);
// public
router.get(
  "/:organizerName",
  validateSchema(getOrganizerParamsSchema, "params"),
  organizerController.getOrganizerByName
);

module.exports = router;
