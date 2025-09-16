const bookingService = require("../services/bookingService");
const handleError = require("../middlewares/errorHandler");

async function addBooking(req, res, next) {
  try {
    const booking = req.body?.booking;

    const response = await bookingService.addBooking(booking);

    const { bookingId, fixedBookingId } = response;
    res.json({ bookingId, fixedBookingId });
  } catch (error) {
    next(error);
  }
}

async function updateBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const booking = req.body?.booking;

    await bookingService.updateBooking(bookingId, booking);
    res.json({});
  } catch (error) {
    next(error);
  }
}

async function deleteBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const { userId, reason, removeFixed, date } = req.body;

    await bookingService.deleteBooking({
      bookingId,
      userId,
      reason,
      date,
      removeFixed,
    });
    res.json({});
  } catch (error) {
    next(error);
  }
}

async function getBookingsByDate(req, res) {
  try {
    const { date, organizerId, sportId, userId } = req.body;
    const bookings = await bookingService.getBookingsByDate({
      date,
      organizerId,
      sportId,
      userId,
    });
    res.json(bookings);
  } catch (error) {
    handleError(error, res);
  }
}

async function getAvailablesByDate(req, res, next) {
  try {
    const { date, organizerId, sportId } = req.body;

    const bookings = await bookingService.getAvailableCourtsByDate({
      date,
      organizerId,
      sportId,
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

async function verifyBookingCode(req, res, next) {
  try {
    const bookingId = Number(req.params.bookingId);
    const { verificationCode } = req.body;

    await bookingService.verifyBookingCode({ bookingId, verificationCode });

    res.json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

async function cancelBookingCode(req, res, next) {
  try {
    const bookingId = Number(req.params.bookingId);

    await bookingService.cancelBookingCode({ bookingId });

    res.json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBookingsByDate,
  addBooking,
  updateBooking,
  deleteBooking,
  // public
  getAvailablesByDate,
  verifyBookingCode,
  cancelBookingCode,
};
