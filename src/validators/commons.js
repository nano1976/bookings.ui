const Joi = require("joi");

const phoneSchema = Joi.string().trim().min(1).max(45);
const positiveIntegerSchema = Joi.number().integer().min(0);
const nameSchema = Joi.string().trim().min(1).max(45);
const numericBooleanSchema = Joi.number().valid(0, 1);

const dateSchema = Joi.string().pattern(
  /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/
);
const timeSchema = Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$|^24:00$/);

module.exports = {
  dateSchema,
  nameSchema,
  numericBooleanSchema,
  phoneSchema,
  positiveIntegerSchema,
  timeSchema,
};
