const BOOKING_STATUS = {
  AVAILABLE: "AVAILABLE",
  BOOKED: "BOOKED",
  NOT_AVAILABLE: "NOT_AVAILABLE",
  ON_HOLD: "ON_HOLD", // public - pending, to be confirmed
  RESERVED: "RESERVED", // rented, but not paid yet -- no used
  FINISHED: "FINISHED",
  REMOVED: "REMOVED", // it is used only for transactions log
  PENDING: "PENDING",
};

const BOOKING_SOURCE = {
  PRIVATE: "PRIVATE",
  PUBLIC: "PUBLIC",
};

module.exports = {
  BOOKING_STATUS,
  BOOKING_SOURCE,
};
