const bookingGenerationDao = require("../daos/bookingGenerationDao");
const { stringToDate } = require("../utils/dateUtils");

async function getLastGenerationForDate(
  { date, organizerId, sportId },
  connection
) {
  return await bookingGenerationDao.getLastGenerationForDate(
    { date: stringToDate(date), organizerId, sportId },
    connection
  );
}

async function insertBookingGeneration(
  { date, organizerId, sportId },
  connection
) {
  return await bookingGenerationDao.insertBookingGeneration(
    {
      date: stringToDate(date),
      organizerId,
      sportId,
    },
    connection
  );
}

module.exports = {
  getLastGenerationForDate,
  insertBookingGeneration,
};
