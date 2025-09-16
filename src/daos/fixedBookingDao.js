/**
 * Mark as deleted a fixed booking
 *
 */
async function deleteFixedBooking({ fixedBookingId, userId }, connection) {
  return await connection.execute(
    `UPDATE railway.fixed_bookings 
        SET isDeleted = 1, userId = ?
        WHERE fixedBookingId = ?`,
    [userId, fixedBookingId]
  );
}

/**
 * Returns if exists fixed bookings between dates for a specific court and time
 *
 */
async function existFixedBookingsBetweenDates(
  { courtId, date, dayOfWeek, endDate, organizerId, sportId, timeId },
  connection
) {
  const existingBookingsQuery = `
    SELECT COUNT(*) as count 
    FROM fixed_bookings
    WHERE 
      dayOfWeek = ?       
      AND (endDate IS NULL OR endDate >= ?) 
      AND (? IS NULL OR startDate <= ?)
      AND organizerId = ?
      AND sportId = ?
      AND courtId = ?
      AND timeId = ?
      AND isDeleted = 0
  `;
  const [existingBookings] = await connection.execute(existingBookingsQuery, [
    dayOfWeek,
    date,
    endDate,
    endDate,
    organizerId,
    sportId,
    courtId,
    timeId,
  ]);
  const existingBookingsForDate = existingBookings[0].count > 0;

  return existingBookingsForDate;
}

/**
 * Get the fixed booking start date
 *
 */
async function getFixedBookingStartDate(fixedBookingId, connection) {
  const result = await connection.execute(
    `SELECT startDate AS start 
      FROM railway.fixed_bookings 
      WHERE fixedBookingId = ?`,
    [fixedBookingId]
  );

  const startDate = result[0][0].start;
  return startDate;
}

/**
 * Retrieves future fixed bookings for a given day of the week, starting from a specific date.
 *
 * This function fetches all fixed bookings from the database that match:
 * - the given day of the week,
 * - the specified organizer and sport,
 * - and either start after the given `periodStart` or have no end date and start before it.
 *
 * Bookings marked as deleted (`isDeleted = 1`) are excluded from the results.
 * Dates are returned in "MM/DD/YYYY" format.
 *
 * @async
 * @function
 * @param {Object} params - The parameters for the query.
 * @param {string} params.dayOfWeek - The day of the week to filter by (e.g., "Monday").
 * @param {number} params.organizerId - The ID of the organizer.
 * @param {string} params.periodStart - The start date of the period to filter from (format: "YYYY-MM-DD").
 * @param {number} params.sportId - The ID of the sport.
 * @param {import('mysql2/promise').PoolConnection} connection - The MySQL connection object.
 * @returns {Promise<Array<Object>>} A list of fixed bookings that match the given criteria.
 */
async function getFutureFixedBookingsByDay(
  { dayOfWeek, organizerId, periodStart, sportId },
  connection
) {
  const queryFixedBookings = `
    SELECT *,
    DATE_FORMAT(startDate, '%m/%d/%Y') AS startDate,
    DATE_FORMAT(endDate, '%m/%d/%Y') AS endDate
    FROM fixed_bookings
    WHERE
      dayOfWeek = ? AND (
        startDate >= ?
        OR (endDate IS NULL AND startDate < ?)
      )
      AND organizerId = ?
      AND sportId = ?
      AND isDeleted = 0
  `;

  const [fixedBookingRows] = await connection.execute(queryFixedBookings, [
    dayOfWeek,
    periodStart,
    periodStart,
    organizerId,
    sportId,
  ]);

  return fixedBookingRows;
}

/**
 * Retrieves all fixed bookings that are valid for a specific date and day of the week,
 * optionally filtering by those updated after a given timestamp.
 *
 * This function is useful for generating or refreshing a schedule, as it returns fixed bookings that:
 * - Match the specified organizer and sport.
 * - Occur on the specified day of the week.
 * - Have a start date before or on the given date.
 * - Either have no end date or an end date after or on the given date.
 * - Optionally, were updated after `lastGeneration`, to retrieve only newly changed bookings.
 *
 * Bookings marked as deleted (`isDeleted = 1`) are excluded.
 *
 * @async
 * @function
 * @param {Object} params - Parameters for filtering bookings.
 * @param {string} params.date - The target date to match against (format: "YYYY-MM-DD").
 * @param {string} params.dayOfWeek - The day of the week to match (e.g., "Tuesday").
 * @param {string|null} params.lastGeneration - A timestamp to fetch only bookings updated after this point (optional).
 * @param {number} params.organizerId - ID of the organizer.
 * @param {number} params.sportId - ID of the sport.
 * @param {import('mysql2/promise').PoolConnection} connection - MySQL connection object.
 * @returns {Promise<Array<Object>>} An array of fixed bookings matching the criteria.
 */
async function getNewFixedBookingsByDate(
  { date, dayOfWeek, lastGeneration, organizerId, sportId },
  connection
) {
  const query = `
    SELECT * 
    FROM railway.fixed_bookings 
    WHERE 
      organizerId = ? AND 
      sportId = ? AND 
      isDeleted = 0 AND 
      dayOfWeek = ? AND 
      startDate <= ? AND 
      (endDate IS NULL OR endDate >= ?)
      ${lastGeneration ? ` AND updatedAt > '${lastGeneration}'` : ""}`;

  const results = await connection.execute(query, [
    organizerId,
    sportId,
    dayOfWeek,
    date,
    date,
  ]);

  return results[0];
}

/**
 * Returns if exist fixed bookings since the last generation for an specific date
 *
 */
async function haveFixedBookingsChangedSince(
  { lastGenerated, organizerId, sportId },
  connection
) {
  if (!lastGenerated) return true;

  const query = `SELECT COUNT(*) as count FROM railway.fixed_bookings WHERE organizerId = ? AND sportId = ? AND (createdAt > ? OR updatedAt > ?)`;
  const [result] = await connection.execute(query, [
    organizerId,
    sportId,
    lastGenerated,
    lastGenerated,
  ]);

  return result[0].count > 0;
}

/**
 * Insert a fixedBooking
 *
 */
async function insertFixedBooking(fixedBooking, connection) {
  const {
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
  } = fixedBooking;

  const query =
    "INSERT INTO railway.fixed_bookings (time, timeId, startDate, endDate, courtId, name, phone, organizerId, sportId, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
  const data = [
    time,
    timeId,
    date,
    endDate,
    courtId,
    name,
    phone,
    organizerId,
    sportId,
    userId,
  ];

  const result = await connection.execute(query, data);
  const fixedBookingId = result[0].insertId;

  return fixedBookingId;
}

/**
 * Update the fixed booking end date
 * When a fixed is deleting, if start date is diferent than current date
 *
 */
async function updateFixedBooking(
  { fixedBookingId, endDate, userId },
  connection
) {
  const query =
    "UPDATE railway.fixed_bookings SET endDate = ?, userId = ? WHERE fixedBookingId = ?";

  await connection.execute(query, [endDate, userId, fixedBookingId]);
}

module.exports = {
  deleteFixedBooking,
  existFixedBookingsBetweenDates,
  getFixedBookingStartDate,
  getFutureFixedBookingsByDay,
  getNewFixedBookingsByDate,
  haveFixedBookingsChangedSince,
  insertFixedBooking,
  updateFixedBooking,
};
