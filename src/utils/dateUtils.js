const mysql = require("mysql2");
const dayjs = require("../utils/dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");

const { FORMATS } = require("../constants/dates");

dayjs.extend(customParseFormat);

// 'MM/DD/YYYY' to 'YYYY-MM-DD'
function stringToDate(dateString) {
  if (!dateString) {
    return null;
  }
  const [month, day, year] = dateString.split("/");
  return `${year}-${month}-${day}`;
}

function dateToString(date) {
  const dateObj = new Date(date);
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  const year = dateObj.getFullYear();
  return `${month}/${day}/${year}`;
}

const adjustToDayStart = (timestamp) => {
  const date = new Date(timestamp);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString();
};

const adjustToDayEnd = (timestamp) => {
  const date = new Date(timestamp);
  date.setUTCHours(23, 59, 59, 999);
  return date.toISOString();
};

function formatTimestampToMySQL(date) {
  const twoDigits = (num) => String(num).padStart(2, "0");

  return (
    `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(
      date.getDate()
    )} ` +
    `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}:${twoDigits(
      date.getSeconds()
    )}`
  );
}

/**
 * Given a date MM/DD/YYYY
 * return the MySql index of day week
 * 0 Sunday for js - 0 Monday for MySql
 *
 */
function getMySQLWeekday(dateStr) {
  const date = dayjs(dateStr, FORMATS.STRING_DATE);
  if (!date.isValid()) {
    throw new Error(`Invalid date: ${dateStr}`);
  }

  const jsDay = date.day(); // JS: 0 = sunday, 6 = saturday
  return (jsDay + 6) % 7; // MySQL: 0 = monday, 6 = sunday
}

/**
 * validate a date in format DD/MM/YYYY
 * @param {string} dateStr - date to validate
 * @param {Object} options
 * @param {boolean} options.allowPast - allow past dates
 * @returns {{ valid: boolean, error?: string, parsedDate?: dayjs.Dayjs }}
 */
function validateDate(dateStr, { allowPast = false } = {}) {
  const parsed = dayjs(dateStr, FORMATS.STRING_DATE, true);

  if (!parsed.isValid()) {
    return {
      valid: false,
      error: `Invalid date format. ${FORMATS.STRING_DATE} is expected.`,
    };
  }

  if (!allowPast && parsed.isBefore(dayjs(), "day")) {
    return { valid: false, error: "Cannot use a date in the past" };
  }

  return { valid: true, parsedDate: parsed };
}

// dateTime
const getDayRangeAsDatetime = (
  dateString,
  inputFormat = FORMATS.STRING_DATE
) => {
  const start = dayjs(dateString, inputFormat)
    .startOf("day")
    .format(FORMATS.DATE_TIME);
  const end = dayjs(dateString, inputFormat)
    .endOf("day")
    .format(FORMATS.DATE_TIME);

  return { start, end };
};

/**
 * Parses a SQL DATETIME string into a dayjs object.
 *
 * @param {string} dateTimeStr - SQL DATETIME string in format "YYYY-MM-DD HH:mm:ss"
 * @returns {dayjs.Dayjs} - A dayjs object representing the datetime
 */
const parseSQLDateTimetoDayjs = (dateTimeStr) => {
  return dayjs(dateTimeStr);
};

/**
 * Converts a dayjs object to a SQL DATETIME string.
 *
 * @param {dayjs.Dayjs} dateObj - The dayjs object to format
 * @returns {string} - SQL DATETIME string in format "YYYY-MM-DD HH:mm:ss"
 */
const parseDayjsToSQLDateTime = (dateObj) => {
  return dateObj.format("YYYY-MM-DD HH:mm:ss");
};

/**
 * Combines a date string and a time string into a single dayjs object.
 *
 * @param {string} dateStr - Date string in format "MM/DD/YYYY"
 * @param {string} timeStr - Time string in format "HH:mm"
 * @returns {dayjs.Dayjs} - A dayjs object representing the combined datetime
 */
const combineDateAndTimeToDayjs = (dateStr, timeStr) => {
  return dayjs(`${dateStr} ${timeStr}`, "MM/DD/YYYY HH:mm");
};

const parseStringDateToDayjs = (dateStr) => {
  return dayjs(dateStr, FORMATS.STRING_DATE);
};

const getDayOfWeekFromDateString = (dateStr) => {
  const dateDayjs = parseStringDateToDayjs(dateStr);

  return dateDayjs.locale("en").format("dddd");
};

function formatTimeFromTimestamp(timestamp) {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0"); // HH
  const minutes = String(date.getMinutes()).padStart(2, "0"); // mm
  return `${hours}:${minutes}`;
}

module.exports = {
  adjustToDayEnd,
  adjustToDayStart,
  dateToString,
  formatTimestampToMySQL,
  stringToDate,
  getMySQLWeekday,
  validateDate,
  //dateTime
  getDayRangeAsDatetime,
  parseSQLDateTimetoDayjs,
  parseDayjsToSQLDateTime,
  combineDateAndTimeToDayjs,
  parseStringDateToDayjs,
  getDayOfWeekFromDateString,
  formatTimeFromTimestamp,
};
