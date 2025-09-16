const express = require("express");
const authRoutes = require("./authRoutes");
const bookingRoutes = require("./bookingRoutes");
const bookingLogRoutes = require("./bookingLogRoutes");
const configurationRoutes = require("./configurationRoutes");
const organizerRoutes = require("./organizerRoutes");
const userRoutes = require("./userRoutes");
const unavailableTimeRoutes = require("./unavailableTimeRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/bookings", bookingRoutes);
router.use("/bookingsLog", bookingLogRoutes);
router.use("/configuration", configurationRoutes);
router.use("/organizers", organizerRoutes);
router.use("/users", userRoutes);
router.use("/unavailableTimes", unavailableTimeRoutes);

module.exports = router;
