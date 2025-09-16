const Joi = require("joi");

const { BOOKING_STATUS } = require("../constants/bookings");
const {
  dateSchema,
  nameSchema,
  phoneSchema,
  positiveIntegerSchema,
  timeSchema,
} = require("./commons");

const codeSchema = Joi.string().trim().min(1).max(6).required();

// get by date
const getBookingsByDateSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
  sportId: positiveIntegerSchema.required(),
  userId: positiveIntegerSchema.required(),
  date: dateSchema.required(),
});

// add
const addBookingItemsSchema = Joi.object({
  userId: positiveIntegerSchema.required(),
  timeId: Joi.number().integer().min(0).required(),
  time: timeSchema.required(),
  courtId: positiveIntegerSchema.required(),
  name: Joi.alternatives().conditional("status", {
    is: BOOKING_STATUS.NOT_AVAILABLE,
    then: Joi.string().valid("").required(),
    otherwise: nameSchema.required(),
  }),

  phone: Joi.alternatives().conditional("status", {
    is: BOOKING_STATUS.NOT_AVAILABLE,
    then: Joi.string().valid("").required(),
    otherwise: phoneSchema.required(),
  }),

  reason: Joi.alternatives().conditional("status", {
    is: BOOKING_STATUS.NOT_AVAILABLE,
    then: nameSchema.required(),
    otherwise: Joi.forbidden(),
  }),

  status: Joi.string()
    .valid(BOOKING_STATUS.BOOKED, BOOKING_STATUS.NOT_AVAILABLE)
    .required(),

  date: dateSchema.required(),
  isFixed: Joi.boolean().required(),
  organizerId: positiveIntegerSchema.required(),
  sportId: positiveIntegerSchema.required(),
  endDate: Joi.alternatives().conditional("isFixed", {
    is: true,
    then: dateSchema.allow("").allow(null).optional(),
    otherwise: Joi.forbidden(),
  }),
});

const addBookingSchema = Joi.object({
  booking: addBookingItemsSchema.required(),
});

// update
const updateBookingItemsSchema = Joi.object({
  userId: positiveIntegerSchema.required(),
  status: Joi.string()
    .valid(
      BOOKING_STATUS.AVAILABLE,
      BOOKING_STATUS.BOOKED,
      BOOKING_STATUS.FINISHED,
      BOOKING_STATUS.NOT_AVAILABLE
    )
    .required(),
  name: Joi.when("status", {
    is: Joi.valid(BOOKING_STATUS.BOOKED, BOOKING_STATUS.FINISHED),
    then: nameSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  phone: Joi.when("status", {
    is: Joi.valid(BOOKING_STATUS.BOOKED, BOOKING_STATUS.FINISHED),
    then: phoneSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  reason: Joi.when("status", {
    is: BOOKING_STATUS.NOT_AVAILABLE,
    then: nameSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  billed: Joi.when("status", {
    is: Joi.valid(BOOKING_STATUS.FINISHED),
    then: positiveIntegerSchema.required(),
    otherwise: Joi.forbidden(),
  }),
});

const updateBookingParamsSchema = Joi.object({
  bookingId: positiveIntegerSchema.required(),
});

const updateBookingBodySchema = Joi.object({
  booking: updateBookingItemsSchema.required(),
});

//delete
const deleteBookingParamsSchema = Joi.object({
  bookingId: positiveIntegerSchema.required(),
});

const deleteBookingBodySchema = Joi.object({
  userId: positiveIntegerSchema.required(),
  reason: Joi.string().trim().min(0).max(45).allow(null).optional(),
  date: dateSchema.required(),
  removeFixed: Joi.bool().optional(),
});

//public - add
const addPublicBookingItemsSchema = addBookingItemsSchema
  .fork(["isFixed", "endDate"], (schema) => schema.forbidden())
  .keys({
    isPublic: Joi.bool().required(),
    userId: positiveIntegerSchema.allow(null).required(),
    status: Joi.string()
      .valid(BOOKING_STATUS.ON_HOLD, BOOKING_STATUS.BOOKED)
      .required(),
  });

const verifyGetAvailablesByDate = Joi.object({
  organizerId: positiveIntegerSchema.required(),
  date: dateSchema.required(),
  sportId: positiveIntegerSchema.optional(),
});

const addPublicBookingSchema = Joi.object({
  booking: addPublicBookingItemsSchema.required(),
});

const verifyCodeBookingParamsSchema = Joi.object({
  bookingId: positiveIntegerSchema.required(),
});

const verifyCodeBookingBodySchema = Joi.object({
  verificationCode: codeSchema,
});

const cancelBookingSchema = Joi.object({
  bookingId: positiveIntegerSchema.required(),
});

module.exports = {
  addBookingSchema,
  addPublicBookingSchema,
  cancelBookingSchema,
  deleteBookingBodySchema,
  deleteBookingParamsSchema,
  getBookingsByDateSchema,
  updateBookingBodySchema,
  updateBookingParamsSchema,
  verifyCodeBookingBodySchema,
  verifyCodeBookingParamsSchema,
  verifyGetAvailablesByDate,
};
