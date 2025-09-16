const { stringToDate } = require("../utils/dateUtils");
const bookingDao = require("../daos/bookingDao");

async function insertBooking(
  {
    courtId,
    date,
    expiresAt = 0,
    fixedBookingId = null,
    isPublic = false,
    name,
    organizerId,
    phone,
    reason = "",
    sportId,
    status,
    time,
    timeId,
    userId,
    verificationCode = "",
  },
  connection
) {
  return await bookingDao.insertBooking(
    {
      courtId,
      date: stringToDate(date),
      expiresAt,
      fixedBookingId,
      isPublic,
      name,
      organizerId,
      phone,
      reason,
      sportId,
      status,
      time,
      timeId,
      userId,
      verificationCode,
    },
    connection
  );
}

module.exports = {
  insertBooking,
};
