const Joi = require("joi");

const {
  nameSchema,
  phoneSchema,
  positiveIntegerSchema,
  timeSchema,
} = require("./commons");

const getOrganizerParamsSchema = Joi.object({
  organizerName: nameSchema.required(),
});

const addOrganizerBodySchema = Joi.object({
  businessName: nameSchema.required(),
  ownerName: nameSchema.required(),
  phone: phoneSchema,
  email: nameSchema,
  userName: nameSchema.required(),
  userEmail: nameSchema.required(),
});

const updateOrganizerBodySchema = addOrganizerBodySchema.keys({
  userId: positiveIntegerSchema.required(),
});

const deleteOrganizerParamsSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
});

const updateOrganizerParamsSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
});

const addOrganizerSportParamsSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
});

const updateOrganizerSportParamsSchema = Joi.object({
  organizersSportsId: positiveIntegerSchema.required(),
});

const updateOrganizerSportItemsSchema = Joi.object({
  bookingDuration: positiveIntegerSchema.required(),
  courtsAmount: positiveIntegerSchema.required(),
  firstTime: timeSchema.required(),
  lastTime: timeSchema.required(),
  name: nameSchema.required(),
  sportId: positiveIntegerSchema.required(),
});

const updateOrganizerSportBodySchema = Joi.object({
  sport: updateOrganizerSportItemsSchema.required(),
});

module.exports = {
  addOrganizerBodySchema,
  addOrganizerSportParamsSchema,
  deleteOrganizerParamsSchema,
  getOrganizerParamsSchema,
  updateOrganizerBodySchema,
  updateOrganizerParamsSchema,
  updateOrganizerSportBodySchema,
  updateOrganizerSportParamsSchema,
};
