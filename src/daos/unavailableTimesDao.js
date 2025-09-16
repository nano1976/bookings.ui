async function addUnavailableTime(
  { courtId, date, organizerId, reason, sportId, timeId, userId },
  connection
) {
  const query = `INSERT INTO railway.unavailable_times 
    (organizerId, sportId, date, courtId, timeId, reason, userId) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const data = [organizerId, sportId, date, courtId, timeId, reason, userId];

  const result = await connection.execute(query, data);
  const unavailableTimeId = result[0]?.insertId;

  return unavailableTimeId;
}

async function deleteUnavailableTime(
  { unavailableTimeId, userId },
  connection
) {
  const query = `UPDATE railway.unavailable_times 
     SET isDeleted = 1, userId = ?
     WHERE unavailableTimeId = ?`;

  const data = [userId, unavailableTimeId];

  return await connection.execute(query, data);
}

async function deleteUnavailableTimeByDate(
  { date, organizerId, sportId, userId },
  connection
) {
  const query = `UPDATE railway.unavailable_times 
     SET isDeleted = 1, userId = ?
     WHERE organizerId = ? AND sportId = ? AND date = ?`;

  const data = [userId, organizerId, sportId, date];

  return await connection.execute(query, data);
}

async function getUnavailableTimesByDate(
  { date, organizerId, sportId },
  connection
) {
  const query = `SELECT unavailableTimeId, courtId, timeId, reason, userId
     FROM railway.unavailable_times WHERE organizerId = ? AND sportId = ?
        AND date = ? AND isDeleted = 0`;
  const data = [organizerId, sportId, date];

  const [unavailableTimes] = await connection.execute(query, data);

  return unavailableTimes;
}

async function getUnavailableTimeById(unavailableTimeId, connection) {
  const query = `SELECT unavailableTimeId, sportId, organizerId, date, courtId, timeId, reason, userId
    FROM railway.unavailable_times WHERE unavailableTimeId = ? AND isDeleted = 0`;

  const [unavailableTimes] = await connection.execute(query, [
    unavailableTimeId,
  ]);

  return unavailableTimes[0];
}

module.exports = {
  addUnavailableTime,
  deleteUnavailableTime,
  deleteUnavailableTimeByDate,
  getUnavailableTimesByDate,
  getUnavailableTimeById,
};
