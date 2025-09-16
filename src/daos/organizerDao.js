const { executeQuery } = require("../db");

async function getOrganizers(
  { whereSQL, params = [], sortBy, sortOrder, limit, offset },
  connection
) {
  const query = `
    SELECT railway.organizers.*, railway.users.userName, railway.users.email AS userEmail FROM railway.organizers 
    JOIN railway.users
    ON railway.organizers.userId = railway.users.userId
    ${whereSQL}
    ORDER BY ${sortBy} ${sortOrder}
    LIMIT ${limit} OFFSET ${offset}`;

  const finalParams = [...(params || [])];

  const [results] = await connection.execute(query, finalParams);

  return results;
}

async function getOrganizersAmount({ whereSQL, params = [] }, connection) {
  const query = `
    SELECT COUNT(*) AS total FROM railway.organizers
    ${whereSQL}
  `;

  const [result] = await connection.execute(query, params);

  return result[0]?.total || 0;
}

async function getOrganizerById(organizerId, connection) {
  const query = `
    SELECT * FROM railway.organizers
    JOIN railway.configuration
      ON railway.organizers.organizerId = railway.configuration.organizerId
    WHERE railway.organizers.organizerId = ?`;

  const [rows] = await connection.execute(query, [organizerId]);
  return rows[0] ?? null;
}

async function getOrganizerByName(organizerName, connection) {
  const query = `
    SELECT * FROM railway.organizers
    JOIN railway.configuration
      ON railway.organizers.organizerId = railway.configuration.organizerId
    WHERE railway.organizers.businessName = ?`;

  const [rows] = await connection.execute(query, [organizerName]);
  return rows[0] ?? null;
}

async function getOrganizerSports(organizerId, connection) {
  const query = `
    SELECT * FROM railway.organizers_sports os
    JOIN railway.sports s
      ON os.sportId = s.sportId
    WHERE os.organizerId = ?`;

  const [rows] = await connection.execute(query, [organizerId]);
  return rows;
}

async function addOrganizer(
  { businessName, ownerName, phone, email },
  connection
) {
  const query =
    "INSERT INTO railway.organizers (businessName, publicName, ownerName, phone, email) VALUES (?, ?, ?, ?, ?)";
  const data = [businessName, publicName, ownerName, phone, email];

  const result = await connection.execute(query, data);
  const organizerId = result[0]?.insertId;

  return organizerId;
}

async function updateOrganizer(
  { businessName, ownerName, phone, email, userId },
  organizerId,
  connection
) {
  const query =
    "UPDATE railway.organizers SET businessName = ?, ownerName = ?, phone = ?, email = ?, userId = ? WHERE organizerId = ?";
  const data = [businessName, ownerName, phone, email, userId, organizerId];

  return await connection.execute(query, data);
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
  const query =
    "UPDATE railway.organizers SET publicName = ?, publicEmail = ?, publicPhone = ?, address = ?, description = ?, schedule = ?, instagram = ?, twitter = ?, logoUrl = ?, mapUrl = ? WHERE organizerId = ?";
  const data = [
    publicName,
    publicEmail,
    publicPhone,
    address,
    description,
    schedule,
    instagram,
    twitter,
    logoUrl,
    mapUrl,
    organizerId,
  ];

  return await connection.execute(query, data);
}

async function deleteOrganizer(organizerId, connection) {
  const query =
    "UPDATE railway.organizers SET isDeleted = 1 WHERE organizerId = ?";

  return await connection.execute(query, [organizerId]);
}

async function addOrganizerSport(
  { courtsAmount, bookingDuration, firstTime, lastTime, sportId },
  organizerId,
  connection
) {
  const query =
    "INSERT INTO railway.organizers_sports(organizerId, sportId, courtsAmount, bookingDuration, firstTime, lastTime) VALUES (?, ?, ?, ?, ?, ?)";
  const data = [
    organizerId,
    sportId,
    courtsAmount,
    bookingDuration,
    firstTime,
    lastTime,
  ];

  const result = await connection.execute(query, data);

  return result.insertId;
}

async function updateOrganizerSport(
  { courtsAmount, bookingDuration, firstTime, lastTime },
  organizersSportsId
) {
  const query =
    "UPDATE railway.organizers_sports SET courtsAmount = ?, bookingDuration = ?, firstTime = ?, lastTime = ? WHERE organizersSportsId = ?";
  const data = [
    courtsAmount,
    bookingDuration,
    firstTime,
    lastTime,
    organizersSportsId,
  ];

  return await executeQuery(query, data);
}

module.exports = {
  addOrganizer,
  addOrganizerSport,
  deleteOrganizer,
  getOrganizerById,
  getOrganizerByName,
  getOrganizerSports,
  getOrganizers,
  getOrganizersAmount,
  updateOrganizer,
  updateOrganizerInformation,
  updateOrganizerSport,
};
