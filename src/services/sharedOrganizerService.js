const organizerDao = require("../daos/organizerDao");

// returns organizer ans its sports, given the organizerId
// it is here cause circular dependecy
async function getOrganizerById(organizerId, connection) {
  const organizer = await organizerDao.getOrganizerById(
    organizerId,
    connection
  );

  if (!organizer) {
    throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
  }

  const organizerSports = await organizerDao.getOrganizerSports(
    organizer.organizerId,
    connection
  );

  return {
    ...organizer,
    sports: organizerSports,
  };
}

module.exports = {
  getOrganizerById,
};
