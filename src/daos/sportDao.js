const { executeQuery } = require("../db");

async function getSports() {
  const query = "SELECT * FROM railway.sports WHERE 1=1";

  return await executeQuery(query, []);
}

/**
 * Return the sport by Id
 *
 * @param {*} sportId
 * @param {*} connection
 */
async function getSportById(sportId, connection) {
  const querySports = `
    SELECT *
    FROM railway.sports
    WHERE sportId  = ?
  `;

  const [sport] = await connection.execute(querySports, [sportId]);

  return sport?.[0] || null;
}

module.exports = {
  getSports,
  getSportById,
};
