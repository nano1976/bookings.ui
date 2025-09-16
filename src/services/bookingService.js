const { withTransaction } = require("../db");
const HttpError = require("../errors/HttpError");

const bookingDao = require("../daos/bookingDao");
const { insertBooking } = require("./sharedBookingService");
const {
  deleteFixedBooking,
  checkAndGenerateFixedBookingsForDate,
  existFixedBookingsBetweenDates,
  getFutureFixedBookingsByDay,
  insertFixedBooking,
} = require("./fixedBookingService");
const { getSportById } = require("./sportService");
const { getOrganizerById } = require("./sharedOrganizerService");
const { getUnavailableTimesByDate } = require("./unavailableTimeService");
const { getUserById } = require("./userService");
const whatsappService = require("./whatsappService");
const {
  buildScheduleForAvailablesCourts,
  buildBookingsSchedule,
} = require("./../utils/bookings");
const { getMySQLWeekday, stringToDate } = require("../utils/dateUtils");
const { ERRORS } = require("../constants/errors");
const { BOOKING_STATUS } = require("../constants/bookings");

/**
 * Adds a new booking (regular or fixed) to the system, ensuring no conflicts exist.
 * This function runs inside a database transaction to maintain data integrity.
 *
 * It checks for overlapping bookings and fixed bookings, c
 * reates a fixed booking record if required,
 * inserts the booking, and optionally generates and sends a verification code if the booking is on hold.
 *
 * @async
 * @function
 * @param {Object} booking - The booking information.
 * @param {number} booking.courtId - ID of the court being booked.
 * @param {string} booking.date - Booking date in "MM/DD/YYYY" format.
 * @param {string} [booking.endDate] - Optional end date for fixed bookings.
 * @param {boolean} [booking.isFixed=false] - Whether the booking is a recurring fixed booking.
 * @param {boolean} [booking.isPublic=false] - Whether the booking is publicly visible.
 * @param {string} booking.name - Name of the person making the booking.
 * @param {number} booking.organizerId - ID of the organizer.
 * @param {string} booking.phone - Contact phone number.
 * @param {number} booking.sportId - ID of the sport.
 * @param {string} booking.status - Status of the booking (e.g. "BOOKED", "ON_HOLD").
 * @param {string} booking.time - Start time of the booking (e.g. "10:00").
 * @param {number} booking.timeId - Time slot identifier.
 * @param {number} booking.userId - ID of the user creating the booking.
 * @param {string} [booking.reason=""] - Optional reason or note for the booking.
 *
 * @returns {Promise<Object>} An object containing:
 *   - `bookingId` {number} - The ID of the newly created booking.
 *   - `fixedBookingId` {number|null} - The ID of the fixed booking if one was created, or null.
 *
 * @throws {HttpError} If an overlapping booking or fixed booking exists during the same period.
 */
async function addBooking(booking) {
  return await withTransaction(async (connection) => {
    const {
      courtId,
      date,
      endDate,
      isFixed,
      isPublic = false,
      name,
      organizerId,
      phone,
      sportId,
      status,
      time,
      timeId,
      userId,
      reason = "",
    } = booking;

    const dayOfWeek = getMySQLWeekday(date);

    // if a book exists
    const existBooking = await bookingDao.existBooking(
      {
        courtId,
        date: stringToDate(date),
        dayOfWeek,
        sportId,
        timeId,
        organizerId,
      },
      connection
    );
    if (existBooking) {
      throw new HttpError(409, ERRORS.BOOKINGS_EXIST);
    }

    let fixedBookingId = null;
    if (isFixed) {
      // check if exists fixed bookings in the period
      const existFixedBookings = await existFixedBookingsBetweenDates(
        { courtId, date, dayOfWeek, endDate, organizerId, sportId, timeId },
        connection
      );
      if (existFixedBookings) {
        throw new HttpError(409, ERRORS.FIXED_BOOKINGS_EXIST);
      }

      // check if exists bookings in the period
      const existBookingsInNextWeeks =
        await bookingDao.existBookingsBetweenDates(
          {
            courtId,
            date: stringToDate(date),
            dayOfWeek,
            endDate: stringToDate(endDate),
            organizerId,
            sportId,
            timeId,
          },
          true,
          connection
        );
      if (existBookingsInNextWeeks) {
        throw new HttpError(409, ERRORS.BOOKINGS_EXIST_IN_NEXT_WEEKS);
      }

      // insert fixed booking
      fixedBookingId = await insertFixedBooking(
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
      );
    }

    let verificationCode, expiresAt;

    if (status === BOOKING_STATUS.ON_HOLD) {
      verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      expiresAt = Date.now() + 10 * 60 * 1000;
    }

    // insert booking
    const bookingId = await insertBooking(
      {
        courtId,
        date,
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

    if (status === BOOKING_STATUS.ON_HOLD) {
      await whatsappService.sendWhatsAppCode("lala", verificationCode);
    }

    return {
      bookingId,
      fixedBookingId,
    };
  });
}

/**
 * Update a booking
 *
 * @param {*} bookingId
 * @param {*} booking
 * @returns
 */
async function updateBooking(
  bookingId,
  { name = "", phone = "", reason = "", status, userId }
) {
  return await withTransaction(async (connection) => {
    // if a book doesnt exist
    const existBooking = await bookingDao.getBookingById(bookingId, connection);
    if (!existBooking) {
      throw new HttpError(409, ERRORS.BOOKING_NOT_FOUND);
    }

    return bookingDao.updateBooking(
      { bookingId, name, phone, reason, status, userId },
      connection
    );
  });
}

/**
 * Checks whether there are any existing bookings for a specific date, organizer, and sport.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for the query.
 * @param {string} params.date - Date to check for bookings, in "MM/DD/YYYY" format.
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} params.sportId - ID of the sport.
 * @param {Object} connection - MySQL database connection object.
 *
 * @returns {Promise<boolean>} `true` if bookings exist for the given date and parameters, `false` otherwise.
 */
async function existBookingsForDate(
  { date, organizerId, sportId },
  connection
) {
  return await bookingDao.existBookingsForDate(
    { date: stringToDate(date), organizerId, sportId },
    connection
  );
}

/**
 * Deletes a booking by its ID. If the booking is part of a fixed (recurring) booking and
 * `removeFixed` is true, it deletes all future bookings related to that fixed booking
 * and also removes the fixed booking itself.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for the booking deletion.
 * @param {number} params.bookingId - The ID of the booking to be deleted.
 * @param {number} params.userId - The ID of the user performing the deletion.
 * @param {string} [params.reason=""] - Optional reason for deleting the booking.
 * @param {string} params.date - The current date of the booking being deleted (used for fixed logic).
 * @param {boolean} params.removeFixed - Whether to also remove related fixed bookings and future instances.
 * @returns {Promise<Object>} The result of the deletion from the DAO.
 * @throws {HttpError} If the booking does not exist.
 */
async function deleteBooking({
  bookingId,
  userId,
  reason = "",
  date,
  removeFixed,
}) {
  return await withTransaction(async (connection) => {
    const booking = await bookingDao.getBookingById(bookingId, connection);
    if (!booking) {
      throw new HttpError(409, ERRORS.BOOKING_NOT_FOUND);
    }

    const { fixedBookingId } = booking;

    //is fixed
    if (!!fixedBookingId && removeFixed) {
      // delete futures bookings for the fixed booking
      await bookingDao.deleteBookingsFromFixedBooking(
        {
          date: stringToDate(date),
          fixedBookingId,
          userId,
          reason,
        },
        connection
      );
      // delete the fixed booking
      await deleteFixedBooking(
        {
          fixedBookingId,
          userId,
          date,
        },
        connection
      );
    }

    return await bookingDao.deleteBooking(
      { bookingId, reason, userId },
      connection
    );
  });
}

/**
 * Retrieves the complete booking schedule for a given date and sport.
 *
 * This includes:
 * - Ensuring fixed bookings are generated if missing.
 * - Getting current and future bookings for the day of the week.
 * - Fetching unavailable times for the date.
 * - Building a complete schedule grid using all this data.
 *
 * @async
 * @function
 * @param {Object} params - The parameters for the query.
 * @param {string} params.date - The date to retrieve the bookings for (in "MM/DD/YYYY" format).
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} params.sportId - ID of the sport.
 * @param {number} params.userId - ID of the user making the request.
 * @returns {Promise<{ schedule: Array<Object> }>} A promise resolving to the booking schedule for the given date.
 *
 * @throws {HttpError} If the sport or user does not exist.
 */
async function getBookingsByDate({ date, organizerId, sportId, userId }) {
  return await withTransaction(async (connection) => {
    const organizer = await getOrganizerById(organizerId, connection);

    // only validates sport and user
    await getSportById(sportId, connection);
    await getUserById(userId, connection);

    const areBookingsForDate = await existBookingsForDate(
      { date, organizerId, sportId },
      connection
    );

    await checkAndGenerateFixedBookingsForDate(
      { areBookingsForDate, date, organizerId, sportId, userId },
      connection
    );

    const dayOfWeek = getMySQLWeekday(date);

    // get the bookings for a date and the list of bookings for the next weeks
    const bookings = await bookingDao.getBookingsByDate(
      { date: stringToDate(date), dayOfWeek, organizerId, sportId },
      connection
    );

    // get the future bookings for a date day for the next weeks
    const futureBookings = await bookingDao.getFutureBookingsByDay(
      {
        date: stringToDate(date),
        dayOfWeek,
        organizerId,
        sportId,
      },
      connection
    );

    // get the future bookings for a date day for the next weeks
    const futureFixedBookings = await getFutureFixedBookingsByDay(
      {
        date,
        organizerId,
        sportId,
      },
      connection
    );

    // get the unavailable times for the date
    const unavailableTimes = await getUnavailableTimesByDate(
      { date, organizerId, sportId },
      connection
    );

    const { bookingDuration, courtsAmount, firstTime, lastTime } =
      organizer.sports.find((s) => s.sportId === sportId);

    // get the complete schedule based on bookings and organizer data
    const schedule = buildBookingsSchedule({
      bookingDuration,
      courtsAmount,
      date,
      firstTime,
      lastTime,
      organizerBookings: bookings,
      futureBookings,
      futureFixedBookings,
      unavailableTimes,
    });

    return { schedule };
  });
}

/**
 * Retrieves a schedule of available courts for a specific date and sport.
 *
 * This function:
 * - Validates the sportId (uses the first organizer sport as fallback).
 * - Ensures that fixed bookings are generated if needed for the date.
 * - Fetches existing bookings and unavailable times.
 * - Builds a schedule grid showing only available courts.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for the query.
 * @param {string} params.date - The target date in "MM/DD/YYYY" format.
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} [params.sportId] - ID of the sport (optional, falls back to the first one if not provided).
 * @returns {Promise<{ schedule: Array<Object> }>} A promise resolving to a schedule showing available courts per time slot.
 *
 * @throws {HttpError} If no valid sportId is found for the organizer.
 */
async function getAvailableCourtsByDate({ date, organizerId, sportId }) {
  return await withTransaction(async (connection) => {
    const organizer = await getOrganizerById(organizerId, connection);

    // if the sportId doesnt exist throw an Error
    // if there isnt sportId and the organizer have sports
    // take the first one by default, otherwise throw an error
    const organizerSports = organizer.sports || [];
    let finalSportId = null;

    if (sportId) {
      const exists = organizerSports.some((organizerSport) => {
        return organizerSport.sportId === sportId;
      });

      if (exists) {
        finalSportId = sportId;
      }
    } else {
      // if has not sportId, the first one is selected by default
      finalSportId = organizerSports[0].sportId;
    }

    if (!finalSportId) {
      throw new HttpError(404, ERRORS.SPORT_NOT_FOUND);
    }

    const areBookingsForDate = await existBookingsForDate(
      {
        date,
        organizerId,
        sportId: finalSportId,
      },
      connection
    );

    await checkAndGenerateFixedBookingsForDate(
      {
        areBookingsForDate,
        date,
        organizerId,
        sportId: finalSportId,
      },
      connection
    );

    // get the bookings for a date
    const dayOfWeek = getMySQLWeekday(date);

    const bookings = await bookingDao.getBookingsByDate(
      {
        date: stringToDate(date),
        dayOfWeek,
        organizerId,
        sportId: finalSportId,
      },
      connection
    );

    // get the unavailable times for the date
    const unavailableTimes = await getUnavailableTimesByDate(
      {
        date,
        organizerId,
        sportId,
      },
      connection
    );

    const sport = organizerSports.find((organizerSport) => {
      return organizerSport.sportId === finalSportId;
    });

    const { bookingDuration, courtsAmount, firstTime, lastTime } = sport;

    const schedule = buildScheduleForAvailablesCourts({
      bookingDuration,
      courtsAmount,
      date,
      firstTime,
      lastTime,
      bookings,
      unavailableTimes,
    });

    return { schedule };
  });
}

/**
 * Verifies a booking's verification code and confirms the booking if valid.
 *
 * This function performs the following steps:
 * - Retrieves the booking by ID.
 * - Validates the expiration of the verification code.
 * - Checks if the allowed number of attempts has been exceeded.
 * - Compares the provided code with the stored one.
 * - If valid, confirms the booking.
 * - If invalid, increments the attempt count and cancels the code if attempts are exhausted.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for verification.
 * @param {number} params.bookingId - ID of the booking to verify.
 * @param {string} params.verificationCode - Code entered by the user.
 * @returns {Promise<{ success: boolean }>} A promise resolving with a success object if the code is valid.
 *
 * @throws {HttpError} If the booking is not found.
 * @throws {HttpError} If the verification code is expired.
 * @throws {HttpError} If the maximum number of attempts is exceeded.
 * @throws {HttpError} If the verification code is invalid (includes remaining attempts in the error).
 */
async function verifyBookingCode({ bookingId, verificationCode }) {
  return await withTransaction(async (connection) => {
    const booking = await bookingDao.getBookingById(bookingId, connection);

    if (!booking) {
      throw new HttpError(404, ERRORS.BOOKING_NOT_FOUND); // external
    }

    const now = Date.now();
    if (now > booking.expiresAt) {
      throw new HttpError(410, ERRORS.CODE_EXPIRED);
    }

    const { organizerId } = booking;
    const organizer = await getOrganizerById(organizerId, connection);
    const { attemptsAllowed } = organizer;

    if (booking.codeAttempts + 1 > attemptsAllowed) {
      throw new HttpError(429, ERRORS.TOO_MANY_ATTEMPTS); // external
    }

    const isValidCode = booking.verificationCode === verificationCode;

    if (!isValidCode) {
      const newCodeAttempts = booking.codeAttempts + 1;
      await bookingDao.updateAttempts(bookingId, newCodeAttempts);

      const remainingAttempts = attemptsAllowed - newCodeAttempts;

      // if reach 0 remaining attempts, cancel the booking code
      if (remainingAttempts === 0) {
        await bookingDao.cancelBookingCode(bookingId, connection);
      }

      throw new HttpError(404, ERRORS.INVALID_CODE, {
        remainingAttempts,
      });
    }

    await bookingDao.confirmBooking(bookingId, connection);

    return {
      success: true,
    };
  });
}

/**
 * Cancels the verification code of a booking that is currently on hold.
 *
 * This function performs the following steps:
 * - Retrieves the booking by ID.
 * - Ensures the booking exists.
 * - Verifies that the booking's status is `ON_HOLD`.
 * - Cancels the verification code in the database.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for the cancellation.
 * @param {number} params.bookingId - ID of the booking to cancel the verification code for.
 * @returns {Promise<{ success: boolean }>} A promise resolving to a success confirmation.
 *
 * @throws {HttpError} If the booking does not exist.
 * @throws {HttpError} If the booking is not in the `ON_HOLD` state.
 */
async function cancelBookingCode({ bookingId }) {
  return await withTransaction(async (connection) => {
    const booking = await bookingDao.getBookingById(bookingId, connection);

    if (!booking) {
      throw new HttpError(404, ERRORS.BOOKING_NOT_FOUND); // external
    }

    if (booking.status !== BOOKING_STATUS.ON_HOLD) {
      throw new HttpError(403, ERRORS.BOOKING_NOT_ON_HOLD); // external
    }
    await bookingDao.cancelBookingCode(bookingId, connection);

    return {
      success: true,
    };
  });
}

module.exports = {
  addBooking,
  cancelBookingCode,
  deleteBooking,
  existBookingsForDate,
  getAvailableCourtsByDate,
  getBookingsByDate,
  updateBooking,
  verifyBookingCode,
};
