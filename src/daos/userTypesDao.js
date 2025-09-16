const { executeQuery } = require("../db");

async function getUsersTypes() {
  const query =
    "SELECT userTypeId, name AS userTypeName FROM railway.users_types";

  const rows = await executeQuery(query);

  return rows;
}

module.exports = {
  getUsersTypes,
};
