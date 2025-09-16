async function getConfigurationOptions(organizerId, connection) {
  const query = "SELECT * FROM railway.configuration WHERE organizerId = ?";
  const [rows] = await connection.execute(query, [organizerId]);

  return rows[0];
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
  const query = `
    INSERT INTO railway.configuration (availabilityMessage, 
      deleteMessage, isMandatoryAvailabilityMessage, isMandatoryDeleteMessage, organizerId,
      isVerificationEnabled, attemptsAllowed) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const data = [
    availabilityMessage,
    deleteMessage,
    isMandatoryAvailabilityMessage,
    isMandatoryDeleteMessage,
    organizerId,
    isVerificationEnabled,
    attemptsAllowed,
  ];

  const result = await connection.execute(query, data);
  const configurationId = result[0]?.insertId;

  return configurationId;
}

async function updateOptions(options, organizerId, connection) {
  const {
    availabilityMessage,
    deleteMessage,
    isMandatoryAvailabilityMessage,
    isMandatoryDeleteMessage,
    isVerificationEnabled,
    attemptsAllowed,
  } = options;

  return await connection.execute(
    "UPDATE railway.configuration SET availabilityMessage = ?, deleteMessage = ?, isMandatoryAvailabilityMessage = ?, isMandatoryDeleteMessage= ?, isVerificationEnabled = ?, attemptsAllowed = ? WHERE organizerId = ?",
    [
      availabilityMessage,
      deleteMessage,
      isMandatoryAvailabilityMessage,
      isMandatoryDeleteMessage,
      isVerificationEnabled,
      attemptsAllowed,
      organizerId,
    ]
  );
}

module.exports = {
  getConfigurationOptions,
  addConfigurationOptions,
  updateOptions,
};
