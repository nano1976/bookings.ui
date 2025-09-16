function setBookingSource(source) {
  return function (req, res, next) {
    req.bookingSource = source;
    next();
  };
}

module.exports = setBookingSource;
