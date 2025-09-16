const { stringToDate } = require("../utils/dateUtils");

/**
 * Return the lastGeneration timestamp for date
 * if there isnt no one, return null
 *
 * @param {*} date
 * @param {*} organizerId
 * @param {*} sportId
 * @param {*} connection
 * @returns
 */
async function getLastGenerationForDate(
  { date, organizerId, sportId },
  connection
) {
  const generationLogQuery = `
    SELECT lastGenerated 
    FROM railway.booking_generation_log 
    WHERE date = ? AND organizerId = ? AND sportId = ?`;
  const [generationLog] = await connection.execute(generationLogQuery, [
    date,
    organizerId,
    sportId,
  ]);

  // lastGenerated time for date bookings
  return generationLog.length ? generationLog[0].lastGenerated : null;
}

/**
 * Insert the lastGeneration timestamp for date
 *
 * @param {*} date
 * @param {*} organizerId
 * @param {*} sportId
 * @param {*} connection
 * @returns
 */
async function insertBookingGeneration(
  { date, organizerId, sportId },
  connection
) {
  // update that last time
  const insertLogQuery = `
    INSERT INTO 
    railway.booking_generation_log(date, lastGenerated, organizerId, sportId) 
    VALUES (?, NOW(), ?, ?) ON DUPLICATE KEY UPDATE lastGenerated=NOW()`;
  await connection.execute(insertLogQuery, [date, organizerId, sportId]);
}

module.exports = {
  getLastGenerationForDate,
  insertBookingGeneration,
};
