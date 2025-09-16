const userService = require("../services/userService");

async function getUsers(req, res, next) {
  try {
    const users = await userService.getUsers(req.body);

    res.json(users);
  } catch (error) {
    next(error);
  }
}

async function addUser(req, res, next) {
  try {
    const {
      email,
      organizerId,
      updaterUserId,
      userName,
      userSports,
      userTypeId,
    } = req.body;

    await userService.addUser({
      email,
      organizerId,
      updaterUserId,
      userName,
      userSports,
      userTypeId,
    });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const { userId } = req.params;
    const { email, updaterUserId, userName, userSports, userTypeId } = req.body;

    await userService.updateUser(
      {
        email,
        updaterUserId,
        userName,
        userSports,
        userTypeId,
      },
      userId
    );

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const { userId } = req.params;
    const { updaterUserId } = req.body;

    await userService.deleteUser({ updaterUserId, userId });

    res.json({});
  } catch (error) {
    next(error);
  }
}

module.exports = {
  addUser,
  deleteUser,
  getUsers,
  updateUser,
};
