const { executeQuery } = require("../db");
const { adjustToDayEnd, adjustToDayStart } = require("../utils/dateUtils");
const mysql = require("mysql2");

async function getBookingsLog(query) {
  const { filters, pagination, sorter } = query;

  const {
    sports = null,
    users = null,
    courts = null,
    dates,
    days,
    timeFrom,
    timeTo,
    name,
    statuses,
    organizerId,
  } = filters;

  if (
    !Array.isArray(dates) ||
    dates.length !== 2 ||
    !Array.isArray(days) ||
    typeof name !== "string" ||
    typeof organizerId !== "number"
  ) {
    return res.status(400).send("Invalid input");
  }

  // Build the conditional query parts
  const conditions = ["railway.bookings.organizerId = ?"];
  const params = [organizerId];

  if (sports) {
    conditions.push(
      `railway.bookings.sportId IN (${sports.map(() => "?").join(", ")})`
    );
    params.push(...sports);
  }

  if (users) {
    conditions.push(
      `railway.bookings.userId IN (${users.map(() => "?").join(", ")})`
    );
    params.push(...users);
  }

  if (courts) {
    conditions.push(
      `railway.bookings.courtId IN (${courts.map(() => "?").join(", ")})`
    );
    params.push(...courts);
  }

  conditions.push(`railway.bookings.date BETWEEN ? AND ?`);
  params.push(adjustToDayStart(dates[0]), adjustToDayEnd(dates[1]));

  conditions.push(
    `DAYNAME(railway.bookings.date) IN (${days.map(() => "?").join(", ")})`
  );
  params.push(...days);

  conditions.push(
    `railway.booking_logs.status IN (${statuses.map(() => "?").join(", ")})`
  );
  params.push(...statuses);

  if (timeFrom) {
    conditions.push("railway.bookings.time >= ?");
    params.push(timeFrom);
  }

  if (timeTo) {
    conditions.push("railway.bookings.time <= ?");
    params.push(timeTo);
  }

  conditions.push(
    "LOWER(railway.bookings.name) LIKE LOWER(CONCAT('%', ?, '%'))"
  );
  params.push(name);

  // Sort
  const { field = "transactionTime", order = "ascend" } = sorter;
  const validSortFields = ["transactionTime"];
  const sanitizedSortBy = validSortFields.includes(field)
    ? field
    : "transactionTime";
  const sanitizedSortOrder = order === "descend" ? "DESC" : "ASC";

  // Pagination
  const { current = 1, pageSize = 10 } = pagination || {};
  const offset = (current - 1) * pageSize;

  // Combine conditions
  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const queryString = `
    SELECT 
      railway.users.email AS email, 
      railway.booking_logs.timestamp AS transactionTime, 
      railway.booking_logs.status AS status, 
      railway.booking_logs.previousStatus AS previousStatus, 
      railway.booking_logs.detail AS detail, 
      railway.bookings.time AS time, 
      railway.bookings.date AS date, 
      railway.bookings.courtId AS court,
      railway.bookings.fixedBookingId AS fixedBookingId
    FROM railway.booking_logs 
    JOIN railway.bookings ON railway.booking_logs.bookingId = railway.bookings.bookingId 
    JOIN railway.users ON railway.booking_logs.userId = railway.users.userId 
    ${whereClause}
    ORDER BY ${sanitizedSortBy} ${sanitizedSortOrder}
    LIMIT ${pageSize} OFFSET ${offset}
  `;

  const rows = await executeQuery(queryString, params);

  const countQuery = `
    SELECT COUNT(*) AS total 
    FROM railway.booking_logs 
    JOIN railway.bookings ON railway.booking_logs.bookingId = railway.bookings.bookingId 
    JOIN railway.users ON railway.booking_logs.userId = railway.users.userId 
    ${whereClause}
  `;

  const countResult = await executeQuery(countQuery, params);
  const total = countResult[0].total;

  return {
    data: rows,
    pagination: {
      current,
      pageSize,
    },
    total,
  };
}

module.exports = {
  getBookingsLog,
};
