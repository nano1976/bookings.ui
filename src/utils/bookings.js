const { getMinutes, getTimesAmountPerDay, minutesToTime } = require("./time");
const {
  combineDateAndTimeToDayjs,
  parseSQLDateTimetoDayjs,
  dateToString,
  formatTimeFromTimestamp,
} = require("./dateUtils");
const { BOOKING_STATUS } = require("../constants/bookings");

/**
 * Checks if a booking exists for a specific court and time, and is not marked as "AVAILABLE".
 *
 * @param {number|string} courtId - The ID of the court to check.
 * @param {number|string} timeId - The ID of the time slot to check.
 * @param {Array<{ courtId: number|string, timeId: number|string, status: string }>} bookings -
 *   List of existing bookings.
 * @returns {boolean} - Returns true if a booking exists for the given court and time with a status
 *   other than AVAILABLE; otherwise, false.
 */
const existsBooking = (courtId, timeId, bookings) => {
  const booking = bookings.find((booking) => {
    return booking.courtId === courtId && booking.timeId === timeId;
  });

  return booking && booking.status !== BOOKING_STATUS.AVAILABLE;
};

/**
 * Returns all booking cells from the schedule that are NOT included in the unavailables list.
 *
 * @param {Array<Object>} schedule - The complete schedule array with time rows and court cells.
 * @param {Array<Object>} unavailables - Array of unavailable slots with courtId and timeId.
 * @returns {Array<Object>} - Array of booking cells that are not marked as unavailable.
 */
function filterAvailableCellsFromSchedule(schedule, unavailables) {
  const unavailableSet = new Set(
    unavailables.map(({ courtId, timeId }) => `c${courtId}_${timeId}`)
  );

  const result = [];

  schedule.forEach((row) => {
    let newRow = {
      time: row.time,
      timeId: row.timeId,
    };

    Object.values(row).forEach((cell) => {
      if (
        cell &&
        typeof cell === "object" &&
        cell.courtId != null &&
        cell.timeId != null
      ) {
        const key = `c${cell.courtId}_${cell.timeId}`;
        if (!unavailableSet.has(key)) {
          newRow = { ...newRow, [`court${cell.courtId}`]: cell };
        }
      }
    });

    const hasCourtKey = Object.keys(newRow).some((key) =>
      key.startsWith("court")
    );

    if (hasCourtKey) {
      result.push(newRow);
    }
  });

  return result;
}

/**
 * Builds a schedule of available courts based on existing bookings and time slots.
 *
 * @param {Object} params - Parameters object.
 * @param {number} params.bookingDuration - Duration of each booking in minutes (e.g., 90).
 * @param {number} params.courtsAmount - Total number of courts to consider.
 * @param {string} params.firstTime - Start time of the day in "HH:mm" format (e.g., "10:00").
 * @param {string} params.lastTime - End time of the day in "HH:mm" format (e.g., "22:00").
 * @param {Array<{ courtId: number, timeId: number, status: string }>} params.bookings -
 *   List of existing bookings for the day.
 *
 * @returns {Array<Object>} An array of time slots (rows) with available courts.
 * Each row object contains:
 *   - `time`: Time label in "HH:mm" format
 *   - `court{n}`: An object with `{ time, timeId, courtId }` if the court is available
 *
 * Rows without any available court are not included.
 */
const buildScheduleForAvailablesCourts = ({
  bookingDuration,
  courtsAmount,
  date,
  firstTime,
  lastTime,
  bookings,
  unavailableTimes,
}) => {
  const timesAmountPerDay = getTimesAmountPerDay(
    firstTime,
    lastTime,
    bookingDuration
  );

  const firstTimeInMinutes = getMinutes(firstTime);
  let schedule = [];

  for (let timeId = 0; timeId < timesAmountPerDay; timeId++) {
    const timeMinutes = firstTimeInMinutes + bookingDuration * timeId;
    const timeString = minutesToTime(timeMinutes);
    let rowObject = {
      time: timeString,
      timeId,
    };

    for (let courtId = 0; courtId < courtsAmount; courtId++) {
      const exists = existsBooking(courtId, timeId, bookings);

      if (!exists) {
        rowObject[`court${courtId}`] = {
          time: timeString,
          timeId,
          courtId,
          date,
        };
      }
    }

    const hasCourtKey = Object.keys(rowObject).some((key) =>
      key.startsWith("court")
    );

    if (hasCourtKey) {
      schedule.push(rowObject);
    }
  }

  const finalSchedule = filterAvailableCellsFromSchedule(
    schedule,
    unavailableTimes
  );

  return finalSchedule;
};

/**
 * Applies NOT_AVAILABLE status and unavailableTimeId to specific cells in the schedule.
 *
 * This function receives an array of unavailable slots (defined by courtId, timeId, and unavailableTimeId)
 * and updates the corresponding cells in the schedule to have a status of NOT_AVAILABLE
 * and attach the unavailableTimeId. Only cells that are originally AVAILABLE or NOT_AVAILABLE will be updated.
 *
 * @param {Array<Object>} schedule - The current schedule array, containing rows with court data.
 * @param {Array<Object>} unavailables - Array of objects with courtId, timeId, and unavailableTimeId to mark as unavailable.
 * @returns {Array<Object>} - A new schedule array with updated cell statuses and unavailableTimeIds.
 */
function markUnavailableInSchedule(schedule, unavailables) {
  // Build a Map for quick lookup of unavailable slots and their IDs
  const unavailableMap = new Map(
    unavailables.map(({ courtId, timeId, unavailableTimeId }) => [
      `c${courtId}_${timeId}`,
      unavailableTimeId,
    ])
  );

  // Create and return a new schedule with modified statuses and IDs
  return schedule.map((row) => {
    const newRow = { ...row };

    for (let i = 0; i < Object.keys(row).length; i++) {
      const cell = row[`court${i}`];
      if (!cell) continue;

      const key = `c${cell.courtId}_${cell.timeId}`;

      // Only modify if it's a target cell and has modifiable status
      if (
        (cell.status === "AVAILABLE" || cell.status === "NOT_AVAILABLE") &&
        unavailableMap.has(key)
      ) {
        newRow[`court${i}`] = {
          ...cell,
          status: "NOT_AVAILABLE",
          unavailableTimeId: unavailableMap.get(key),
        };
      }
    }

    return newRow;
  });
}

/**
 * Generate the Schedule grid with all free reservations
 */
const generateSchedule = ({
  bookingDuration,
  courtsAmount,
  date,
  firstTime,
  timesAmountPerDay,
}) => {
  const firstTimeInMinutes = getMinutes(firstTime); // 600
  let schedule = [];

  for (let timeId = 0; timeId < timesAmountPerDay; timeId++) {
    const timeMinutes = firstTimeInMinutes + bookingDuration * timeId; // 600, 690, 780
    const timeString = minutesToTime(timeMinutes);
    let rowObject = {
      time: timeString,
      timeId,
    };
    for (let courtId = 0; courtId < courtsAmount; courtId++) {
      rowObject = {
        ...rowObject,
        [`court${courtId}`]: {
          time: timeString,
          timeId,
          courtId,
          name: "",
          phone: "",
          status: BOOKING_STATUS.AVAILABLE,
          date,
          bookings: [],
        },
      };
    }
    schedule.push(rowObject);
  }

  return schedule;
};

/**
 *
 * @param {*} param0
 * @returns
 */
const buildBookingsSchedule = ({
  bookingDuration,
  courtsAmount,
  date,
  firstTime,
  lastTime,
  organizerBookings,
  futureBookings,
  futureFixedBookings,
  unavailableTimes,
}) => {
  // Get the amount of times
  const timesAmountPerDay = getTimesAmountPerDay(
    firstTime,
    lastTime,
    bookingDuration
  );

  const schedule = generateSchedule({
    bookingDuration,
    courtsAmount,
    date,
    firstTime,
    timesAmountPerDay,
  });

  organizerBookings.forEach((element) => {
    const {
      courtId,
      timeId,
      bookingId,
      fixedBookingId = null,
      isFixed, //
      endDate,
      startDate,
      isPublic,
      createdAt,
    } = element;

    schedule[timeId] = {
      ...schedule[timeId],
      ...(element.status === BOOKING_STATUS.AVAILABLE && {
        courtAvailable: true,
      }),
      //si hay al menos uno disponible
      [`court${courtId}`]: {
        ...schedule[timeId][`court${courtId}`],
        status: element.status || BOOKING_STATUS.AVAILABLE,
        name: element.name,
        phone: element.phone,
        bookingId,
        fixedBookingId,
        isFixed, //
        endDate,
        startDate,
        isPublic: !!isPublic,
        creationTime: formatTimeFromTimestamp(createdAt),
      },
    };
  });

  futureBookings.forEach((element) => {
    const { courtId, date, name, phone, timeId } = element;

    schedule[timeId] = {
      ...schedule[timeId],
      [`court${courtId}`]: {
        ...schedule[timeId][`court${courtId}`],
        bookings: [
          ...schedule[timeId][`court${courtId}`].bookings,
          {
            date: dateToString(date),
            name,
            phone,
            isFixed: false,
          },
        ],
      },
    };
  });

  futureFixedBookings.forEach((element) => {
    const { courtId, name, phone, timeId, startDate, endDate, fixedBookingId } =
      element;

    schedule[timeId] = {
      ...schedule[timeId],
      [`court${courtId}`]: {
        ...schedule[timeId][`court${courtId}`],
        bookings: [
          ...schedule[timeId][`court${courtId}`].bookings,
          {
            name,
            phone,
            isFixed: true,
            startDate,
            endDate,
            fixedBookingId,
          },
        ],
      },
    };
  });

  const finalSchedule = markUnavailableInSchedule(schedule, unavailableTimes);

  return finalSchedule;
};

module.exports = {
  buildScheduleForAvailablesCourts,
  buildBookingsSchedule,
};
