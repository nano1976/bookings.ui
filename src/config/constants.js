const PASSWORD_RESET = {
  EXPIRATION_MS: 3600000, // 1h
  EMAIL_SUBJECT: "Restablece tu contraseña",
  BASE_URL: process.env.CLIENT_URL || "http://localhost:3000",
};

const ADMIN_USER_TYPE_ID = 2;

const DEFAULT_ORGANIZER_CONFIGURATION = {
  availabilityMessage: "razón por no disponible",
  deleteMessage: "razón de la eliminación",
  isMandatoryAvailabilityMessage: true,
  isMandatoryDeleteMessage: true,
  isVerificationEnabled: true,
  attemptsAllowed: 2,
};

module.exports = {
  ADMIN_USER_TYPE_ID,
  DEFAULT_ORGANIZER_CONFIGURATION,
  PASSWORD_RESET,
};
