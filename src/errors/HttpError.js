const { ERROR_MESSAGES } = require("../constants/errors");

class HttpError extends Error {
  constructor(statusCode, code, details = {}) {
    const message = ERROR_MESSAGES[code] || `Error desconocido (${code})`;
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = HttpError;
