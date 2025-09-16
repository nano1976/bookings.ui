const userSportsDao = require("../daos/userSportsDao");

async function addUserSport({ sportId, userId }, connection) {
  return await userSportsDao.addUserSport({ sportId, userId }, connection);
}

async function updateSports({ userSports, userId, updaterUserId }, connection) {
  return await userSportsDao.updateSports(
    { userSports, userId, updaterUserId },
    connection
  );
}

async function getUsersSportsByUserId(userId, connection) {
  return await userSportsDao.getUsersSportsByUserId(userId, connection);
}

module.exports = {
  addUserSport,
  getUsersSportsByUserId,
  updateSports,
};
