const { withTransaction } = require("../db");
const configurationDao = require("../daos/configurationDao");
const organizerService = require("./organizerService");
const sharedOrganizerService = require("./sharedOrganizerService");
const HttpError = require("../errors/HttpError");

async function getConfigurationOptions(organizerId, connection) {
  return await configurationDao.getConfigurationOptions(
    organizerId,
    connection
  );
}

async function addConfigurationOptions(
  {
    availabilityMessage,
    deleteMessage,
    isMandatoryAvailabilityMessage,
    isMandatoryDeleteMessage,
    isVerificationEnabled,
    attemptsAllowed,
  },
  organizerId,
  connection
) {
  return await configurationDao.addConfigurationOptions(
    {
      availabilityMessage,
      deleteMessage,
      isMandatoryAvailabilityMessage,
      isMandatoryDeleteMessage,
      isVerificationEnabled,
      attemptsAllowed,
    },
    organizerId,
    connection
  );
}

async function updateOptions(options, organizerId) {
  return await withTransaction(async (connection) => {
    const organizer = await sharedOrganizerService.getOrganizerById(
      organizerId,
      connection
    );

    if (!organizer) {
      throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
    }

    return await configurationDao.updateOptions(
      options,
      organizerId,
      connection
    );
  });
}

async function updateInformation(
  {
    address,
    description,
    instagram,
    logoUrl,
    mapUrl,
    publicEmail,
    publicName,
    publicPhone,
    schedule,
    twitter,
  },
  organizerId
) {
  return await withTransaction(async (connection) => {
    const organizer = await sharedOrganizerService.getOrganizerById(
      organizerId,
      connection
    );

    if (!organizer) {
      throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
    }

    return await organizerService.updateOrganizerInformation(
      {
        address,
        description,
        instagram,
        logoUrl,
        mapUrl,
        publicEmail,
        publicName,
        publicPhone,
        schedule,
        twitter,
      },
      organizerId,
      connection
    );
  });
}

module.exports = {
  addConfigurationOptions,
  getConfigurationOptions,
  updateInformation,
  updateOptions,
};
