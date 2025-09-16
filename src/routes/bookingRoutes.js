const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/bookingController");
const authenticateToken = require("../middlewares/authMiddleware");
const validateSchema = require("../middlewares/validateSchema");
const setBookingSource = require("../middlewares/setBookingSource");
const {
  getBookingsByDateSchema,
  addBookingSchema,
  updateBookingParamsSchema,
  updateBookingBodySchema,
  deleteBookingParamsSchema,
  deleteBookingBodySchema,
  addPublicBookingSchema,
  verifyGetAvailablesByDate,
  cancelBookingSchema,
  verifyCodeBookingParamsSchema,
  verifyCodeBookingBodySchema,
} = require("../validators/bookingSchema");
const { BOOKING_SOURCE } = require("../constants/bookings");

router.post(
  "/byDate",
  authenticateToken,
  validateSchema(getBookingsByDateSchema, "body"),
  bookingController.getBookingsByDate
);
router.post(
  "/",
  authenticateToken,
  validateSchema(addBookingSchema, "body"),
  setBookingSource(BOOKING_SOURCE.PRIVATE),
  bookingController.addBooking
);
router.put(
  "/:bookingId",
  authenticateToken,
  validateSchema(updateBookingParamsSchema, "params"),
  validateSchema(updateBookingBodySchema, "body"),
  bookingController.updateBooking
);
router.post(
  "/remove/:bookingId",
  authenticateToken,
  validateSchema(deleteBookingParamsSchema, "params"),
  validateSchema(deleteBookingBodySchema, "body"),
  bookingController.deleteBooking
);
// publics
router.post(
  "/availablesByDate",
  validateSchema(verifyGetAvailablesByDate, "body"),
  bookingController.getAvailablesByDate
);
router.post(
  "/public",
  validateSchema(addPublicBookingSchema, "body"),
  setBookingSource(BOOKING_SOURCE.PUBLIC),
  bookingController.addBooking
);
router.patch(
  "/public/:bookingId/verify",
  validateSchema(verifyCodeBookingParamsSchema, "params"),
  validateSchema(verifyCodeBookingBodySchema, "body"),
  bookingController.verifyBookingCode
);
router.patch(
  "/public/:bookingId/cancel",
  validateSchema(cancelBookingSchema, "params"),
  bookingController.cancelBookingCode
);

module.exports = router;
