const { withTransaction } = require("../db");

const { stringToDate } = require("../utils/dateUtils");

const organizerService = require("../services/organizerService");

const unavailableTimeDao = require("../daos/unavailableTimesDao");
const { ERRORS } = require("../constants/errors");
const HttpError = require("../errors/HttpError");

async function addUnavailableTime({
  courtId,
  date,
  organizerId,
  reason = "",
  sportId,
  timeId,
  userId,
}) {
  return await withTransaction(async (connection) => {
    const unavailableTimeId = await unavailableTimeDao.addUnavailableTime(
      {
        courtId,
        date: stringToDate(date),
        organizerId,
        reason,
        sportId,
        timeId,
        userId,
      },
      connection
    );

    return {
      unavailableTimeId,
    };
  });
}

/**
 * Add multiple unavailable time slots in a single transaction.
 *
 * @param {Object} params
 * @param {number} params.organizerId
 * @param {number} params.sportId
 * @param {Array<Object>} params.slots - List of { courtId, startTime, endTime, startDate, endDate }
 * @param {string} params.reason
 * @param {number} params.userId
 * @returns {Promise<Object>} - { insertedCount: number }
 */
async function addBulkUnavailableFromSchedule({
  date,
  organizerId,
  reason,
  sportId,
  userId,
  unavailables,
}) {
  return await withTransaction(async (connection) => {
    // remove old unavailables
    await unavailableTimeDao.deleteUnavailableTimeByDate(
      {
        date: stringToDate(date),
        organizerId,
        sportId,
        userId,
      },
      connection
    );

    const insertPromises = unavailables.map((slot) => {
      const { courtId, timeId } = slot;

      return unavailableTimeDao.addUnavailableTime(
        {
          courtId,
          date: stringToDate(date),
          organizerId,
          reason,
          sportId,
          timeId,
          userId,
        },
        connection
      );
    });

    await Promise.all(insertPromises);
  });
}

async function deleteUnavailableTime({ unavailableTimeId, userId }) {
  return await withTransaction(async (connection) => {
    const unavailableTime = await unavailableTimeDao.getUnavailableTimeById(
      unavailableTimeId,
      connection
    );
    if (!unavailableTime) {
      throw new HttpError(404, ERRORS.UNAVAILABLE_TIME_NOT_FOUND);
    }

    await unavailableTimeDao.deleteUnavailableTime(
      {
        unavailableTimeId,
        userId,
      },
      connection
    );
  });
}

async function getUnavailableTimesByDate(
  { date, organizerId, sportId },
  connection
) {
  const unavailableTimes = await unavailableTimeDao.getUnavailableTimesByDate(
    { date: stringToDate(date), organizerId, sportId },
    connection
  );

  return unavailableTimes;
}

module.exports = {
  addBulkUnavailableFromSchedule,
  addUnavailableTime,
  deleteUnavailableTime,
  getUnavailableTimesByDate,
};
