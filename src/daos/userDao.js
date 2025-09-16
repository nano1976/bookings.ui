const ALLOWED_FIELDS = ["userId", "email", "email", "reset_password_token"];

async function addUser(
  { email, organizerId, password, updaterUserId, userName, userTypeId },
  connection
) {
  const query =
    "INSERT INTO railway.users (userName, email, password, userTypeId, organizerId, updaterUserId) VALUES (?, ?, ?, ?, ?, ?)";
  const data = [
    userName,
    email,
    password,
    userTypeId,
    organizerId,
    updaterUserId,
  ];

  const result = await connection.execute(query, data);

  return result[0]?.insertId;
}

async function deleteUser({ updaterUserId, userId }, connection) {
  return await connection.execute(
    "UPDATE railway.users SET isDeleted = 1, updaterUserId = ? WHERE userId = ?",
    [updaterUserId, userId]
  );
}

async function getUserBy(field, value, connection) {
  if (!ALLOWED_FIELDS.includes(field)) {
    throw new Error();
  }

  const sql = `
    SELECT u.*, ut.name as userTypeName 
    FROM railway.users u
    JOIN railway.users_types ut
    ON u.userTypeId = ut.userTypeId
    WHERE \`${field}\` = ? AND isDeleted = 0  LIMIT 1`;

  const [rows] = await connection.execute(sql, [value]);

  return rows?.[0] || null;
}

const getUserById = (userId, connection) =>
  getUserBy("userId", userId, connection);
const getUserByEmail = (email, connection) =>
  getUserBy("email", email, connection);
const getUserByUserName = (email, connection) =>
  getUserBy("email", email, connection);
const getUserByToken = (token, connection) =>
  getUserBy("reset_password_token", token, connection);

async function getUsers(filters, connection) {
  const { filter, organizerId, pagination, sorter } = filters;

  const { current = 1, pageSize = 10 } = pagination || {};
  const { field = "userName", order = "ascend" } = sorter || {};
  const { fields: filterFields = [], text: filterText = "" } = filter || {};

  const validSortFields = ["userName", "email"];
  const validSortOrders = ["ascend", "descend"];

  const sanitizedSortBy = validSortFields.includes(field) ? field : "userName";
  const sanitizedSortOrder = validSortOrders.includes(order)
    ? order === "ascend"
      ? "ASC"
      : "DESC"
    : "ASC";
  const sanitizedPage = parseInt(current, 10) > 0 ? parseInt(current, 10) : 1;
  const sanitizedPageSize =
    parseInt(pageSize, 10) > 0 ? parseInt(pageSize, 10) : 10;
  const offset = (sanitizedPage - 1) * sanitizedPageSize;

  let filterQuery = "";
  if (filterText && filterFields.length > 0) {
    const conditions = filterFields
      .filter((f) => validSortFields.includes(f))
      .map((field) => `${field} LIKE '%${filterText}%'`)
      .join(" OR ");

    if (conditions) {
      filterQuery = ` AND (${conditions})`;
    }
  }

  const queryStr = `
    SELECT u.email, u.userId, u.userName, u.userTypeId, ut.name AS userTypeName
    FROM railway.users u
    JOIN railway.users_types ut ON u.userTypeId = ut.userTypeId
    WHERE u.organizerId = ${organizerId} AND u.isDeleted = 0
    ${filterQuery}
    ORDER BY u.${sanitizedSortBy} ${sanitizedSortOrder}
    LIMIT ${sanitizedPageSize} OFFSET ${offset};
  `;

  const [users] = await connection.execute(queryStr);

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM railway.users
    WHERE organizerId = ${organizerId} AND isDeleted = 0
    ${filterQuery};
  `;
  const [countResult] = await connection.execute(countQuery);
  const total = countResult[0].total;

  return {
    users,
    pagination: {
      current: sanitizedPage,
      pageSize: sanitizedPageSize,
    },
    total,
  };
}

async function updatePassword(userId, hashed, connection) {
  return await connection.execute(
    "UPDATE railway.users SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE userId = ?",
    [hashed, userId]
  );
}

async function updateResetPassword(userId, token, expires, connection) {
  return await connection.execute(
    "UPDATE railway.users SET reset_password_token = ?, reset_password_expires = ? WHERE userId = ?",
    [token, expires, userId]
  );
}

async function updateUser(
  { email, updaterUserId, userName, userTypeId },
  userId,
  connection
) {
  return await connection.execute(
    "UPDATE railway.users SET userName = ?, email = ?, userTypeId = ?, updaterUserId = ? WHERE userId = ?",
    [userName, email, userTypeId, updaterUserId, userId]
  );
}

module.exports = {
  addUser,
  deleteUser,
  getUserByEmail,
  getUserById,
  getUserByUserName,
  getUserByToken,
  getUsers,
  updatePassword,
  updateResetPassword,
  updateUser,
};
