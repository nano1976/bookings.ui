const { BOOKING_STATUS } = require("../constants/bookings");
const {
  stringToDate,
  getMySQLWeekday,
  parseSQLDateTimetoDayjs,
  getDayOfWeekFromDateString,
  parseDayjsToSQLDateTime,
  formatTimestampToMySQL,
  parseStringDateToDayjs,
} = require("../utils/dateUtils");

const fixedBookingDao = require("../daos/fixedBookingDao");
const bookingGenerationService = require("./bookingGenerationService");
const { insertBooking } = require("./sharedBookingService");

/**
 * Checks if fixed bookings need to be generated for a given date,
 * based on whether bookings already exist for that date or if any
 * fixed booking definitions have changed since the last generation.
 *
 * If generation is needed, it fetches the relevant fixed bookings
 * and inserts them as regular bookings into the system.
 *
 * This function also records a booking generation timestamp, both before
 * and after insertion, to track when bookings were generated for the date.
 *
 * @async
 * @function
 * @param {Object} params - Parameters object.
 * @param {boolean} params.areBookingsForDate - Whether there are already bookings for the given date.
 * @param {string} params.date - The date for which to check/generate bookings.
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} params.sportId - ID of the sport.
 * @param {number} params.userId - ID of the user who is generating the bookings.
 * @param {import('mysql2/promise').PoolConnection} connection - MySQL database connection.
 *
 * @returns {Promise<void>} Resolves once the process is completed.
 */
async function checkAndGenerateFixedBookingsForDate(
  { areBookingsForDate, date, organizerId, sportId, userId },
  connection
) {
  const lastGeneration =
    await bookingGenerationService.getLastGenerationForDate(
      { date, organizerId, sportId },
      connection
    );
  const fixedBookingsChanged =
    await fixedBookingDao.haveFixedBookingsChangedSince(
      {
        lastGenerated: lastGeneration && formatTimestampToMySQL(lastGeneration),
        organizerId,
        sportId,
      },
      connection
    );
  await bookingGenerationService.insertBookingGeneration(
    { date, organizerId, sportId },
    connection
  );
  if (!areBookingsForDate || fixedBookingsChanged) {
    const dayOfWeek = getMySQLWeekday(date);

    const fixedBookings = await fixedBookingDao.getNewFixedBookingsByDate(
      {
        dayOfWeek,
        date: stringToDate(date),
        lastGeneration: lastGeneration
          ? formatTimestampToMySQL(lastGeneration)
          : null,
        organizerId,
        sportId,
      },
      connection
    );
    for (const fixedBooking of fixedBookings) {
      const booking = {
        ...fixedBooking,
        userId,
        date,
        status: BOOKING_STATUS.BOOKED,
        isGenerated: true,
      };
      await insertBooking(booking, connection);
    }
    await bookingGenerationService.insertBookingGeneration(
      {
        date,
        organizerId,
        sportId,
      },
      connection
    );
  }
}

/**
 * Deletes or updates a fixed booking based on its start date and the selected deletion date.
 *
 * - If the selected date is equal to the booking's start date,
 *   the entire fixed booking is deleted.
 * - Otherwise, the booking is updated by setting its `endDate` to one week before the selected date,
 *   effectively shortening the recurring period.
 *
 * @async
 * @function
 * @param {Object} params - Parameters object.
 * @param {number} params.fixedBookingId - The ID of the fixed booking to delete or update.
 * @param {number} params.userId - ID of the user performing the action.
 * @param {string} params.date - The selected date for deletion (format: "MM/DD/YYYY").
 * @param {import('mysql2/promise').PoolConnection} connection - MySQL database connection.
 *
 * @returns {Promise<void>} Resolves once the fixed booking is either deleted or updated.
 */
async function deleteFixedBooking(
  { fixedBookingId, userId, date },
  connection
) {
  const startDate = await fixedBookingDao.getFixedBookingStartDate(
    fixedBookingId,
    connection
  );

  const currenDateDayjs = parseStringDateToDayjs(date);
  const startDateDayjs = parseSQLDateTimetoDayjs(startDate);

  if (currenDateDayjs.isSame(startDateDayjs)) {
    await fixedBookingDao.deleteFixedBooking(
      {
        fixedBookingId,
        userId,
      },
      connection
    );
  } else {
    const newEndDate = currenDateDayjs.subtract(1, "week");

    await fixedBookingDao.updateFixedBooking(
      {
        fixedBookingId,
        endDate: parseDayjsToSQLDateTime(newEndDate),
        userId,
      },
      connection
    );
  }
}

/**
 * Checks if there are any fixed bookings for a specific court and time slot
 * that overlap partially or fully with a given date range.
 *
 * This is useful to validate whether a new fixed booking can be scheduled without
 * conflicting with existing recurring bookings.
 *
 * @async
 * @function
 * @param {Object} params - Parameters object.
 * @param {number} params.courtId - ID of the court to check.
 * @param {string} params.date - Start date of the period to check (format: "MM/DD/YYYY").
 * @param {string} params.endDate - End date of the period to check (format: "MM/DD/YYYY").
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} params.sportId - ID of the sport.
 * @param {number} params.timeId - Time slot identifier to check.
 * @param {import('mysql2/promise').PoolConnection} connection - MySQL database connection.
 *
 * @returns {Promise<boolean>} Returns `true` if any conflicting fixed bookings exist, otherwise `false`.
 */
async function existFixedBookingsBetweenDates(
  { courtId, date, endDate, organizerId, sportId, timeId },
  connection
) {
  const dayOfWeek = getMySQLWeekday(date);

  return await fixedBookingDao.existFixedBookingsBetweenDates(
    {
      courtId,
      date: stringToDate(date),
      dayOfWeek,
      endDate: stringToDate(endDate),
      organizerId,
      sportId,
      timeId,
    },
    connection
  );
}

/**
 * Return the future fixed bookings for a date day for the next weeks
 *
 * @param {*} date
 * @param {*} organizerId
 * @param {*} sportId
 * @returns
 */
async function getFutureFixedBookingsByDay(
  { date, organizerId, sportId },
  connection
) {
  const dayOfWeek = getMySQLWeekday(date);
  const dateDayjs = parseStringDateToDayjs(date);
  const periodStart = parseDayjsToSQLDateTime(dateDayjs.add(1, "week"));

  return await fixedBookingDao.getFutureFixedBookingsByDay(
    { dayOfWeek, organizerId, periodStart, sportId },
    connection
  );
}

/**
 * Insert a fixed booking
 * used by addBooking
 *
 * Insert the fixed and update the last generation for the date
 *
 * @param {*} fixedBooking
 * @param {*} connection
 * @returns
 */
async function insertFixedBooking(
  {
    courtId,
    date,
    endDate,
    name,
    organizerId,
    phone,
    sportId,
    time,
    timeId,
    userId,
  },
  connection
) {
  const fixedBookingId = await fixedBookingDao.insertFixedBooking(
    {
      courtId,
      date: stringToDate(date),
      endDate: endDate ? stringToDate(endDate) : null,
      name,
      organizerId,
      phone,
      sportId,
      time,
      timeId,
      userId,
    },
    connection
  );
  await bookingGenerationService.insertBookingGeneration(
    {
      date,
      organizerId,
      sportId,
    },
    connection
  );

  return fixedBookingId;
}

module.exports = {
  checkAndGenerateFixedBookingsForDate,
  deleteFixedBooking,
  existFixedBookingsBetweenDates,
  getFutureFixedBookingsByDay,
  insertFixedBooking,
};
