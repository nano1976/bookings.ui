const { executeQuery } = require("../db");
const { BOOKING_STATUS } = require("../constants/bookings");

/**
 * Mark as deleted a booking
 *
 */
async function deleteBooking({ bookingId, userId, reason }, connection) {
  return await connection.execute(
    "UPDATE railway.bookings SET isDeleted = 1, userId = ?, reason = ? WHERE bookingId = ?",
    [userId, reason, bookingId]
  );
}

/**
 * Mark as deleted the future bookings that belong to a fixed booking
 *
 */
async function deleteBookingsFromFixedBooking(
  { date, fixedBookingId, userId, reason },
  connection
) {
  return await connection.execute(
    `UPDATE railway.bookings 
      SET isDeleted = 1, userId = ?, reason = ? 
      WHERE fixedBookingId = ? AND date >= ?`,
    [userId, reason, fixedBookingId, date]
  );
}

/**
 * Returns if exist a booking for a specific date, time and court
 *
 */
async function existBooking(
  { courtId, date, dayOfWeek, sportId, timeId, organizerId },
  connection
) {
  return existBookingsBetweenDates(
    { courtId, date, dayOfWeek, endDate: date, sportId, timeId, organizerId },
    true,
    connection
  );
}

/**
 * Returns if exists bookings between dates for a specific court and time
 *
 */
async function existBookingsBetweenDates(
  { courtId, date, dayOfWeek, endDate, organizerId, sportId, timeId },
  includeDate,
  connection
) {
  const existingBookingsQuery = `
    SELECT COUNT(*) as count 
    FROM bookings
    WHERE 
      dayOfWeek = ?
      AND date ${includeDate ? ">=" : ">"} ?
      AND (date <= ? OR ? IS NULL)
      AND organizerId = ?
      AND sportId = ?
      AND courtId = ?
      AND timeId = ?
      AND isDeleted = 0
      AND (
         status != ?
          OR (status = ? AND expiresAt > (UNIX_TIMESTAMP() * 1000))
      )`;
  const [existingBookings] = await connection.execute(existingBookingsQuery, [
    dayOfWeek,
    date,
    endDate,
    endDate,
    organizerId,
    sportId,
    courtId,
    timeId,
    BOOKING_STATUS.ON_HOLD,
    BOOKING_STATUS.ON_HOLD,
  ]);
  const existingBookingsForDate = existingBookings[0].count > 0;

  return existingBookingsForDate;
}

/**
 * Return if exist bookings for an specific day
 *
 * @param {*} connection
 * @returns
 */
async function existBookingsForDate(
  { date, organizerId, sportId },
  connection
) {
  const existBookingsForDateQuery = `
    SELECT COUNT(*) as count 
    FROM railway.bookings 
    WHERE 
      date = ? 
      AND organizerId = ? 
      AND sportId = ? 
      AND isDeleted = 0 
      AND (
         status != ?
          OR (status = ? AND expiresAt > (UNIX_TIMESTAMP() * 1000))
      )`;

  const [existingBookings] = await connection.execute(
    existBookingsForDateQuery,
    [date, organizerId, sportId, BOOKING_STATUS.ON_HOLD, BOOKING_STATUS.ON_HOLD]
  );

  return existingBookings[0].count > 0;
}

/**
 * Insert a booking
 *
 * @param {*} booking
 * @param {*} connection
 * @returns
 */
async function insertBooking(booking, connection) {
  const {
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
  } = booking;

  const query =
    "INSERT INTO railway.bookings (time, timeId, date, courtId, name, phone, status, organizerId, sportId, userId, fixedBookingId, reason, verificationCode, expiresAt, isPublic) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
  const data = [
    time,
    timeId,
    date,
    courtId,
    name,
    phone,
    status,
    organizerId,
    sportId,
    userId,
    fixedBookingId,
    reason,
    verificationCode,
    expiresAt,
    isPublic,
  ];

  const result = await connection.execute(query, data);
  const bookingId = result[0]?.insertId;

  return bookingId;
}

/**
 * Update a booking
 * fixedBookingId cant be update
 *
 */
async function updateBooking(
  { bookingId, name, phone, reason, status, userId },
  connection
) {
  await connection.execute(
    "UPDATE railway.bookings SET name = ?, phone = ?, status = ?, userId = ?, reason = ? WHERE bookingId = ?",
    [name, phone, status, userId, reason, bookingId]
  );
}

async function getBookingsByDate(
  { date, dayOfWeek, organizerId, sportId },
  connection
) {
  const queryBookings = `
    SELECT
      b.*,
      'booking' AS type,
      NULL AS dayOfWeek,
      DATE_FORMAT(fb.endDate, '%m/%d/%Y') AS endDate,
      DATE_FORMAT(fb.startDate, '%m/%d/%Y') AS startDate
    FROM railway.bookings b
    LEFT JOIN railway.fixed_bookings fb
    ON b.fixedBookingId = fb.fixedBookingId 
    WHERE
      b.dayOfWeek = ?
      AND b.date = ?
      AND b.organizerId = ?
      AND b.sportId = ?
      AND b.isDeleted = 0
      AND (
        b.status != ?
        OR (b.status = ? AND b.expiresAt > (UNIX_TIMESTAMP() * 1000))
      )
  `;

  const [bookingRows] = await connection.execute(queryBookings, [
    dayOfWeek,
    date,
    organizerId,
    sportId,
    BOOKING_STATUS.ON_HOLD,
    BOOKING_STATUS.ON_HOLD,
  ]);

  return bookingRows;
}

/**
 * Return the future bookings for a date day for the next weeks
 *
 */
async function getFutureBookingsByDay(
  { date, dayOfWeek, organizerId, sportId },
  connection
) {
  const queryBookings = `
    SELECT *
    FROM bookings
    WHERE
      dayOfWeek = ?
      AND date > ?
      AND organizerId = ?
      AND sportId = ?
      AND isDeleted = 0
      AND fixedBookingId IS NULL
      AND (
        status != ?
        OR (status = ? AND expiresAt > (UNIX_TIMESTAMP() * 1000))
      )
    ORDER BY date
  `;

  const [bookings] = await connection.execute(queryBookings, [
    dayOfWeek,
    date,
    organizerId,
    sportId,
    BOOKING_STATUS.ON_HOLD,
    BOOKING_STATUS.ON_HOLD,
  ]);

  return bookings;
}

/**
 * Return the booking by Id
 *
 */
async function getBookingById(bookingId, connection) {
  const queryBookings = `
    SELECT *
    FROM bookings
    WHERE bookingId  = ?
  `;

  const [bookings] = await connection.execute(queryBookings, [bookingId]);

  return bookings?.[0] || null;
}

/**
 * Mark a booking as confirmed (cause the user sent the correct verificationCode confirmation)
 *
 */
async function confirmBooking(bookingId, connection) {
  return await connection.execute(
    `UPDATE railway.bookings 
      SET status = ? 
      WHERE bookingId = ?`,
    [BOOKING_STATUS.BOOKED, bookingId]
  );
}

/**
 * Mark a booking on hold as available
 *
 */
async function cancelBookingCode(bookingId, connection) {
  return await connection.execute(
    `UPDATE railway.bookings 
      SET isDeleted = 1 WHERE bookingId = ?`,
    [bookingId]
  );
}

/**
 * Update the attemps amount
 *
 */
async function updateAttempts(bookingId, newAmount) {
  return await executeQuery(
    `UPDATE railway.bookings SET codeAttempts = ? WHERE bookingId = ?`,
    [newAmount, bookingId]
  );
}

module.exports = {
  cancelBookingCode,
  confirmBooking,
  deleteBooking,
  deleteBookingsFromFixedBooking,
  existBooking,
  existBookingsBetweenDates,
  existBookingsForDate,
  getBookingById,
  getBookingsByDate,
  getFutureBookingsByDay,
  insertBooking,
  updateAttempts,
  updateBooking,
};
