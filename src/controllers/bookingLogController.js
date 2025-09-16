const bookingLogService = require("../services/bookingLogService");
const handleError = require("../middlewares/errorHandler");

async function getBookingsLog(req, res) {
  try {
    const bookingsLog = await bookingLogService.getBookingsLog(req.body);
    res.json({ ...bookingsLog });
  } catch (error) {
    handleError(error, res);
  }
}

module.exports = {
  getBookingsLog,
};
