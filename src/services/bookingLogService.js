const bookingLogDao = require("../daos/bookingLogDao");

async function getBookingsLog(query) {
  return await bookingLogDao.getBookingsLog(query);
}

module.exports = {
  getBookingsLog,
};
