/**
 * Retrieves the sports associated with a list of user IDs from the `railway.users_sports` table.
 *
 * @async
 * @function
 * @param {number[]} userIds - An array of user IDs to fetch sports for.
 * @param {import('mysql2/promise').Connection} connection - A MySQL2 promise-based connection instance.
 * @returns {Promise<Array<{ userId: number, sportId: number }>>}
 *   A promise that resolves to an array of objects containing userId and sportId.
 *
 * @example
 * const userIds = [1, 2, 3];
 * const sports = await getUsersSportsByUserIds(userIds, connection);
 * console.log(sports);
 * // Output: [ { userId: 1, sportId: 5 }, { userId: 2, sportId: 7 }, ... ]
 */
async function getUsersSportsByUserIds(userIds, connection) {
  if (!userIds.length) return [];

  const placeholders = userIds.map(() => "?").join(", ");

  const queryStr = `
    SELECT userId, sportId 
    FROM railway.users_sports 
    WHERE userId IN (${placeholders}) AND isDeleted = 0
  `;

  const [rows] = await connection.execute(queryStr, userIds);

  return rows; // Array of { userId, sportId }
}

// mark the previous ones as deleted and insert the new ones
async function updateSports({ userId, userSports, updaterUserId }, connection) {
  await connection.execute(
    "UPDATE railway.users_sports SET isDeleted = 1 WHERE userId = ?",
    [userId]
  );

  if (userSports.length > 0) {
    const values = userSports.map((obj) => [userId, obj, updaterUserId]);
    const placeholders = values.map(() => "(?, ?, ?)").join(", ");
    const insertQuery = `INSERT INTO railway.users_sports (userId, sportId, updaterUserId) VALUES ${placeholders}`;
    const flattenedValues = values.flat();

    await connection.execute(insertQuery, flattenedValues);
  }
}

async function addUserSport({ sportId, userId }, connection) {
  const query =
    "INSERT INTO railway.users_sports (userId, sportId) VALUES(?, ?)";
  const data = [userId, sportId];

  await connection.execute(query, data);
}

/**
 * Retrieves the sports associated with a single user ID from the `railway.users_sports` table.
 *
 * @param {number} userId - The ID of the user.
 * @param {import('mysql2/promise').Connection} connection - A MySQL2 promise-based connection.
 */
async function getUsersSportsByUserId(userId, connection) {
  const queryStr = `
    SELECT 
      s.sportId,
      s.name,
      s.courtLabel,
      os.courtsAmount,
      os.bookingDuration,
      os.firstTime,
      os.lastTime
    FROM users u
    JOIN users_sports us ON u.userId = us.userId
    JOIN sports s ON us.sportId = s.sportId
    JOIN organizers_sports os ON u.organizerId = os.organizerId AND s.sportId = os.sportId
    WHERE u.userId = ? AND us.isDeleted = 0
  `;

  const [rows] = await connection.execute(queryStr, [userId]);
  return rows;
}

module.exports = {
  addUserSport,
  getUsersSportsByUserIds,
  getUsersSportsByUserId,
  updateSports,
};
