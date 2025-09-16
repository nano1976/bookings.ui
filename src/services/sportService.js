const HttpError = require("../errors/HttpError");
const { ERRORS } = require("../constants/errors");
const sportDao = require("../daos/sportDao");

async function getSports() {
  return await sportDao.getSports();
}

async function getSportById(sportId, connection) {
  const sport = await sportDao.getSportById(sportId, connection);

  if (!sport) {
    throw new HttpError(404, ERRORS.SPORT_NOT_FOUND);
  }

  return sport;
}

module.exports = {
  getSportById,
  getSports,
};
