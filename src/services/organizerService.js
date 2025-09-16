const { withTransaction } = require("../db");

const organizerDao = require("../daos/organizerDao");
const userService = require("./userService");
const userSportsService = require("./userSportsService");
const configurationService = require("./configurationService");
const HttpError = require("../errors/HttpError");
const { ERRORS } = require("../constants/errors");
const { DEFAULT_ORGANIZER_CONFIGURATION } = require("../config/constants");

async function getOrganizers(query) {
  return await withTransaction(async (connection) => {
    const { filter, pagination, sorter } = query;

    // PAGINATION
    const currentPage = parseInt(pagination?.current, 10) || 1;
    const pageSize = parseInt(pagination?.pageSize, 10) || 10;
    const offset = (currentPage - 1) * pageSize;

    // ORDER
    const validSortFields = ["businessName", "ownerName"];
    const validSortOrders = ["ascend", "descend"];

    const requestedSortField = sorter?.field || "businessName";
    const requestedSortOrder = sorter?.order || "ascend";

    const sortBy = validSortFields.includes(requestedSortField)
      ? requestedSortField
      : "businessName";

    const sortOrder =
      validSortOrders.includes(requestedSortOrder) &&
      requestedSortOrder === "descend"
        ? "DESC"
        : "ASC";

    // FILTERS
    const validFilterFields = ["businessName", "ownerName", "email", "phone"];
    const filterText = filter?.text || "";
    const filterFields = (filter?.fields || []).filter((field) =>
      validFilterFields.includes(field)
    );

    const whereClauses = ["railway.organizers.isDeleted = 0"];
    const params = [];

    if (filterText && filterFields.length > 0) {
      const conditions = filterFields.map((field) => `${field} LIKE ?`);
      whereClauses.push(`(${conditions.join(" OR ")})`);
      filterFields.forEach(() => params.push(`%${filterText}%`));
    }

    const whereSQL =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const [rows, total] = await Promise.all([
      organizerDao.getOrganizers(
        {
          whereSQL,
          params,
          sortBy,
          sortOrder,
          limit: pageSize,
          offset,
        },
        connection
      ),
      organizerDao.getOrganizersAmount({ whereSQL, params }, connection),
    ]);

    const enrichedRows = await Promise.all(
      rows.map(async (organizerRow) => {
        const { organizerId } = organizerRow;

        const organizerSports = await organizerDao.getOrganizerSports(
          organizerId,
          connection
        );

        const configuration =
          await configurationService.getConfigurationOptions(
            organizerId,
            connection
          );

        return {
          ...organizerRow,
          sports: organizerSports,
          configuration,
        };
      })
    );

    return {
      data: enrichedRows,
      pagination: {
        current: currentPage,
        pageSize,
      },
      total,
    };
  });
}

async function addOrganizer({
  businessName,
  ownerName,
  phone,
  email,
  userName,
  userEmail,
}) {
  await withTransaction(async (connection) => {
    // if the organizer name already exist
    const existOrganizer = await getOrganizerByName(
      businessName,
      true,
      connection
    );
    if (existOrganizer) {
      throw new HttpError(409, ERRORS.ORGANIZER_NAME_EXIST);
    }

    // if the user email already exist
    const existUser = await userService.getUserByEmail(userEmail, connection);
    if (existUser) {
      throw new HttpError(409, ERRORS.USER_EMAIL_ALREADY_IN_USE);
    }
    // add the organizer
    const organizerId = await organizerDao.addOrganizer(
      {
        businessName,
        ownerName,
        phone,
        email,
      },
      connection
    );
    // add the user with organizerId
    const userId = await userService.addUserFromOrganizer(
      {
        userName,
        userEmail,
        organizerId,
      },
      connection
    );
    // update the userId of the organizer
    await organizerDao.updateOrganizer(
      {
        businessName,
        ownerName,
        phone,
        email,
        userId,
      },
      organizerId,
      connection
    );
    // add the default configuration
    await configurationService.addConfigurationOptions(
      DEFAULT_ORGANIZER_CONFIGURATION,
      organizerId,
      connection
    );
  });
}

async function updateOrganizer(organizer, organizerId) {
  await withTransaction(async (connection) => {
    const { userId, userEmail, userName } = organizer;

    // new user name is already in use
    const existingUser = await userService.getUserByEmail(
      userEmail,
      connection
    );
    if (existingUser && existingUser.userId !== userId) {
      throw new HttpError(409, ERRORS.USER_EMAIL_ALREADY_IN_USE);
    }

    await userService.updateUserFromOrganizer(
      { userEmail, userId, userName },
      connection
    );

    return await organizerDao.updateOrganizer(
      organizer,
      organizerId,
      connection
    );
  });
}

async function updateOrganizerInformation(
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
) {
  return await organizerDao.updateOrganizerInformation(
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
}

async function deleteOrganizer(organizerId) {
  await withTransaction(async (connection) => {
    // get the organizer to retrieve the admin user
    const organizer = await organizerDao.getOrganizerById(
      organizerId,
      connection
    );

    if (!organizer) {
      throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
    }

    const { userId } = organizer;

    await userService.deleteUser(userId, connection);

    return await organizerDao.deleteOrganizer(organizerId, connection);
  });
}

async function addOrganizerSport(sport, organizerId) {
  return await withTransaction(async (connection) => {
    // get the organizer to retrieve the admin user
    const organizer = await organizerDao.getOrganizerById(
      organizerId,
      connection
    );

    if (!organizer) {
      throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
    }

    const { sportId } = sport;
    const { userId } = organizer;

    // add the sport to the admin user
    await userSportsService.addUserSport({ sportId, userId }, connection);

    const organizersSportsId = await organizerDao.addOrganizerSport(
      sport,
      organizerId,
      connection
    );

    return organizersSportsId;
  });
}

async function updateOrganizerSport(sport, organizersSportsId) {
  return await organizerDao.updateOrganizerSport(sport, organizersSportsId);
}

async function getOrganizerByName(
  organizerName,
  fromAddOrganizer = false,
  connection
) {
  if (connection) {
    return await getOrganizerByNameInternal(
      organizerName,
      fromAddOrganizer,
      connection
    );
  }

  return await withTransaction(async (connection) => {
    return await getOrganizerByNameInternal(
      organizerName,
      fromAddOrganizer,
      connection
    );
  });
}

// returns organizer ans its sports, given the name
async function getOrganizerByNameInternal(
  organizerName,
  fromAddOrganizer = false,
  connection
) {
  const organizer = await organizerDao.getOrganizerByName(
    organizerName,
    connection
  );

  if (!organizer) {
    return fromAddOrganizer
      ? null
      : new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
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

async function getOrganizerSportBookingDuration(
  organizerId,
  sportId,
  connection
) {
  const organizerSports = await organizerDao.getOrganizerSports(
    organizerId,
    connection
  );
  const sport = organizerSports.find((os) => os.sportId === sportId);

  return sport.bookingDuration;
}

module.exports = {
  addOrganizer,
  addOrganizerSport,
  deleteOrganizer,
  getOrganizerByName,
  getOrganizers,
  getOrganizerSportBookingDuration,
  updateOrganizer,
  updateOrganizerInformation,
  updateOrganizerSport,
};
