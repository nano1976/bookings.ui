const Joi = require("joi");

const {
  positiveIntegerSchema,
  nameSchema,
  numericBooleanSchema,
} = require("./commons");

const updateConfigurationItemsSchema = Joi.object({
  isMandatoryDeleteMessage: numericBooleanSchema.required(),
  deleteMessage: nameSchema.required(),
  isMandatoryAvailabilityMessage: numericBooleanSchema.required(),
  availabilityMessage: nameSchema.required(),
  isVerificationEnabled: numericBooleanSchema.required(),
  attemptsAllowed: Joi.number().min(0).max(10).required(),
});

const updateConfigurationParamsSchema = Joi.object({
  organizerId: positiveIntegerSchema.required(),
});

const updateConfigurationBodySchema = Joi.object({
  options: updateConfigurationItemsSchema.required(),
});

module.exports = {
  updateConfigurationParamsSchema,
  updateConfigurationBodySchema,
};
