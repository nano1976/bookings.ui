const unavailableTimeService = require("../services/unavailableTimeService");

async function addUnavailableTime(req, res, next) {
  try {
    const { courtId, date, organizerId, reason, sportId, timeId, userId } =
      req.body;

    const response = await unavailableTimeService.addUnavailableTime({
      courtId,
      date,
      organizerId,
      reason,
      sportId,
      timeId,
      userId,
    });

    const { unavailableTimeId } = response;
    res.json({ unavailableTimeId });
  } catch (error) {
    next(error);
  }
}

async function addBulkUnavailableFromSchedule(req, res, next) {
  try {
    const { date, organizerId, reason, sportId, unavailables, userId } =
      req.body;

    await unavailableTimeService.addBulkUnavailableFromSchedule({
      date,
      organizerId,
      reason,
      sportId,
      userId,
      unavailables,
    });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function deleteUnavailableTime(req, res, next) {
  try {
    const { unavailableTimeId } = req.params;
    const { userId } = req.body;

    await unavailableTimeService.deleteUnavailableTime({
      unavailableTimeId,
      userId,
    });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function getUnavailablesByDate(req, res, next) {
  try {
    const { date } = req.body?.unavailableTime;

    const response = await unavailableTimeService.getUnavailableTimesByDate({
      date,
    });

    const { unavailableTimes } = response;
    res.json({ unavailableTimes });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  addBulkUnavailableFromSchedule,
  addUnavailableTime,
  getUnavailablesByDate,
  deleteUnavailableTime,
};
