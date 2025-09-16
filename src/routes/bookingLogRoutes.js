const express = require("express");
const router = express.Router();
const bookingLogController = require("../controllers/bookingLogController");
const authenticateToken = require("../middlewares/authMiddleware");

router.post("/", authenticateToken, bookingLogController.getBookingsLog);

module.exports = router;
