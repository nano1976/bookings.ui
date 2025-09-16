const bcrypt = require("bcryptjs");
const { withTransaction } = require("../db");
const userDao = require("../daos/userDao");
const userTypesDao = require("../daos/userTypesDao");
const sharedOrganizerService = require("./sharedOrganizerService");
const userSportsService = require("./userSportsService");
const HttpError = require("../errors/HttpError");
const { ADMIN_USER_TYPE_ID } = require("../config/constants");
const { ERRORS } = require("../constants/errors");

async function addUser({
  email,
  organizerId,
  updaterUserId,
  userName,
  userSports,
  userTypeId,
}) {
  return await withTransaction(async (connection) => {
    const organizer = await sharedOrganizerService.getOrganizerById(
      organizerId,
      connection
    );
    if (!organizer) {
      throw new HttpError(404, ERRORS.ORGANIZER_NOT_FOUND);
    }

    const existingUser = await userDao.getUserByEmail(email, connection);
    if (existingUser) {
      throw new HttpError(409, ERRORS.USER_EMAIL_ALREADY_IN_USE);
    }

    // by default password is the userEmail
    const hashedPassword = await bcrypt.hash(email, 10);

    // add user
    const userId = await userDao.addUser(
      {
        email,
        organizerId,
        password: hashedPassword,
        updaterUserId,
        userName,
        userTypeId,
      },
      connection
    );

    // add user sports
    await userSportsService.updateSports(
      {
        userId,
        userSports,
        updaterUserId,
      },
      connection
    );

    return userId;
  });
}

async function addUserFromOrganizer(
  { userName, userEmail, organizerId },
  connection
) {
  // by default password is the userEmail
  const hashedPassword = await bcrypt.hash(userEmail, 10);

  const userId = await userDao.addUser(
    {
      email: userEmail,
      organizerId,
      password: hashedPassword,
      updaterUserId: null,
      userName,
      userTypeId: ADMIN_USER_TYPE_ID,
    },
    connection
  );

  return userId;
}

async function deleteUser({ updaterUserId, userId }) {
  await withTransaction(async (connection) => {
    // user not exist
    const existsUser = await userDao.getUserById(userId, connection);
    if (!existsUser) {
      throw new HttpError(404, ERRORS.USER_NOT_FOUND);
    }

    await userDao.deleteUser({ updaterUserId, userId }, connection);
  });
}

async function getUsers(filters) {
  return withTransaction(async (connection) => {
    const { users, pagination, total } = await userDao.getUsers(
      filters,
      connection
    );

    const usersWithSports = await Promise.all(
      users.map(async (user) => {
        const sportsUser = await userSportsService.getUsersSportsByUserId(
          user.userId,
          connection
        );
        return {
          ...user,
          userSports: sportsUser.map((su) => su.sportId),
        };
      })
    );

    return { users: usersWithSports, pagination, total };
  });
}

async function getUserByEmail(email, connection) {
  const user = await userDao.getUserByEmail(email, connection);
  if (!user) {
    return null;
  }

  const sports = await userSportsService.getUsersSportsByUserId(
    user.userId,
    connection
  );

  return {
    ...user,
    userSports: sports,
  };
}

async function getUserById(userId, connection) {
  const user = await userDao.getUserById(userId, connection);
  if (!user) {
    throw new HttpError(404, ERRORS.USER_NOT_FOUND);
  }

  return user;
}

/**
 * Retrieves a user by their username along with their associated sport IDs.
 *
 * This function runs within a database transaction. If the user is not found,
 * it throws a 404 HTTP error. If found, it returns the user object extended
 * with a `sports` property containing an array of sport IDs.
 *
 * @async
 * @function
 * @param {string} email - The username of the user to retrieve.
 * @returns {Promise<Object>} The user object including their sport IDs.
 * @throws {HttpError} Throws a 404 error if the user is not found.
 *
 * @example
 * const user = await getUserByName("john_doe");
 * console.log(user);
 * // {
 * //   userId: 1,
 * //   name: "John Doe",
 * //   email: "john@example.com",
 * //   sports: [1, 2, 5]
 * // }
 */
async function getUserByUserName(email) {
  return await withTransaction(async (connection) => {
    const user = await userDao.getUserByUserName(email, connection);
    if (!user) {
      throw new HttpError(404, ERRORS.USER_NOT_FOUND);
    }

    const sports = await userSportsService.getUsersSportsByUserId(
      user.userId,
      connection
    );
    const sportsIds = sports.map((row) => row.sportId);

    return {
      ...user,
      userSports: sportsIds,
    };
  });
}

async function getUserByToken(token, connection) {
  const user = await userDao.getUserByToken(token, connection);
  if (!user) {
    throw new HttpError(400, ERRORS.INVALID_TOKEN);
  }

  return user;
}

async function getUsersTypes() {
  return await userTypesDao.getUsersTypes();
}

async function updatePassword(userId, password, connection) {
  await userDao.updatePassword(userId, password, connection);
}

async function updateResetPassword(userId, token, expires, connection) {
  await userDao.updateResetPassword(userId, token, expires, connection);
}

async function updateUser(
  { email, updaterUserId, userName, userSports, userTypeId },
  userId
) {
  await withTransaction(async (connection) => {
    // user not exist
    const existsUser = await userDao.getUserById(userId, connection);
    if (!existsUser) {
      throw new HttpError(404, ERRORS.USER_NOT_FOUND);
    }

    // new user email is already in use
    const existingUser = await userDao.getUserByEmail(email, connection);
    if (existingUser && existingUser.userId !== userId) {
      throw new HttpError(409, ERRORS.USER_EMAIL_ALREADY_IN_USE);
    }

    // update user
    await userDao.updateUser(
      { email, updaterUserId, userName, userTypeId },
      userId,
      connection
    );

    // update user sports
    await userSportsService.updateSports(
      {
        userId,
        userSports,
        updaterUserId,
      },
      connection
    );
  });
}

async function updateUserFromOrganizer(
  { userId, userName, userEmail },
  connection
) {
  await userDao.updateUser(
    { userName, email: userEmail, userTypeId: ADMIN_USER_TYPE_ID },
    userId,
    connection
  );
}

module.exports = {
  addUser,
  addUserFromOrganizer,
  deleteUser,
  getUserByEmail,
  getUserById,
  getUserByToken,
  getUserByUserName,
  getUsers,
  getUsersTypes,
  updatePassword,
  updateResetPassword,
  updateUser,
  updateUserFromOrganizer,
};
