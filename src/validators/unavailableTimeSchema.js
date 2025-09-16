const Joi = require("joi");

const { dateSchema, positiveIntegerSchema, timeSchema } = require("./commons");

// add
const addUnavailableTimeSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
  sportId: positiveIntegerSchema.required(),
  userId: positiveIntegerSchema.required(),
  courtId: positiveIntegerSchema.required(),
  time: timeSchema.required(),
  date: dateSchema.required(),
  reason: Joi.string().trim().min(0).max(255),
});

// delete
const deleteUnavailableTimeParamsSchema = Joi.object({
  unavailableTimeId: positiveIntegerSchema.required(),
});

const deleteUnavailableTimeBodySchema = Joi.object({
  userId: positiveIntegerSchema.required(),
  time: timeSchema.required(),
  date: dateSchema.required(),
});

module.exports = {
  addUnavailableTimeSchema,
  deleteUnavailableTimeParamsSchema,
  deleteUnavailableTimeBodySchema,
};
