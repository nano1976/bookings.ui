const { withTransaction } = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const { PASSWORD_RESET } = require("../config/constants");
const { jwtSecret, jwtExpiration } = require("../config/auth");
const { ERRORS } = require("../constants/errors");
const sharedOrganizerService = require("../services/sharedOrganizerService");
const userService = require("../services/userService");
const sportService = require("../services/sportService");
const usersTypesService = require("../services/userService");
const configurationOptionsService = require("../services/configurationService");
const { t } = require("../utils/translate");
const { hashPassword, validatePassword } = require("../utils/passwords");
const sendEmail = require("../utils/sendEmail");
const { buildResetEmailContent } = require("../utils/emailTemplates");
const HttpError = require("../errors/HttpError");

async function loginUser({ email, password }) {
  return await withTransaction(async (connection) => {
    const { token, user } = await login(email, password, connection);

    const [sports, usersTypes] = await Promise.all([
      sportService.getSports(),
      usersTypesService.getUsersTypes(),
    ]);

    // if is superAdmin
    if (!user.organizerId) {
      return {
        sports,
        token,
        user,
        usersTypes,
      };
    } else {
      // get organizer
      const organizer = await sharedOrganizerService.getOrganizerById(
        user.organizerId,
        connection
      );
      const configurationOptions =
        await configurationOptionsService.getConfigurationOptions(
          user.organizerId,
          connection
        );

      return {
        organizer,
        sports,
        token,
        user,
        usersTypes,
        configurationOptions,
      };
    }
  });
}

async function login(email, password, connection) {
  const user = await userService.getUserByEmail(email, connection);
  if (!user) {
    throw new HttpError(404, ERRORS.USER_NOT_FOUND);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new HttpError(401, ERRORS.INVALID_CREDENTIALS);
  }

  const payload = {
    userId: user.userId,
    userTypeId: user.userTypeId,
    organizerId: user.organizerId,
  };

  const token = jwt.sign(payload, jwtSecret, {
    expiresIn: jwtExpiration,
  });

  return {
    token,
    user,
  };
}

/**
 * Changes a user's password after verifying their current one.
 *
 * @param {number} userId - The ID of the user changing their password.
 * @param {string} currentPassword - The user's current password (plain text).
 * @param {string} newPassword - The new password to set.
 * @param {string} confirmPassword - Confirmation of the new password.
 * @throws {HttpError} If validation fails at any step.
 * @returns {Promise<void>}
 */
async function changePassword({
  userId,
  currentPassword,
  newPassword,
  confirmPassword,
  token,
}) {
  return await withTransaction(async (connection) => {
    // 1. Match new password and confirmation
    if (newPassword !== confirmPassword) {
      throw new HttpError(400, ERRORS.PASSWORDS_DO_NOT_MATCH);
    }

    // 2. Get user
    const user = userId
      ? await userService.getUserById(userId, connection)
      : await userService.getUserByToken(token, connection);

    // 3. Compare current password (plaintext) with hashed
    // if token exists, current password isn't verified
    const isMatch =
      token || (await bcrypt.compare(currentPassword, user.password));
    if (!isMatch) {
      throw new HttpError(401, ERRORS.INCORRECT_PASSWORD);
    }

    // 4. Ensure new password is different from the current one
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new HttpError(422, ERRORS.PASSWORD_MUST_BE_DIFFERENT);
    }

    // 5. validate password strength
    const validation = validatePassword(newPassword, user.email);
    if (!validation.valid) {
      throw new HttpError(400, ERRORS.PASSWORD_MUST_BE_DIFFERENT, {
        errors: validation.errors.join(" "),
      });
    }

    const userIdentifier = userId || user.userId;

    // 6. Hash new password and update it
    const hashed = await hashPassword(newPassword);
    await userService.updatePassword(userIdentifier, hashed, connection);
  });
}

async function forgotPassword({ email }) {
  return await withTransaction(async (connection) => {
    const user = await userService.getUserByEmail(email, connection);
    if (!user) {
      throw new HttpError(404, ERRORS.USER_NOT_FOUND);
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = Date.now() + PASSWORD_RESET.EXPIRATION_MS;

    await userService.updateResetPassword(
      user.userId,
      token,
      expires,
      connection
    );

    const resetUrl = `${PASSWORD_RESET.BASE_URL}/resetPassword?token=${token}`;
    const htmlContent = buildResetEmailContent(resetUrl);

    await sendEmail(email, t("passwordReset.subject"), htmlContent);
  });
}

// public
async function resetPassword({ token, newPassword, confirmPassword }) {
  await changePassword({ newPassword, confirmPassword, token });
}

module.exports = {
  loginUser,
  changePassword,
  forgotPassword,
  resetPassword,
};
