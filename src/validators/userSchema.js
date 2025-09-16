const Joi = require("joi");

const { positiveIntegerSchema, nameSchema } = require("./commons");

const getUsersSchema = Joi.object({
  filter: Joi.object({
    text: Joi.string().allow("").required(),
    fields: Joi.array()
      .items(Joi.string().valid("userName", "email"))
      .required(),
  }).required(),

  pagination: Joi.object({
    current: Joi.number().integer().min(0).required(),
    pageSize: Joi.number().integer().min(1).required(),
  }).required(),

  sorter: Joi.object({
    field: Joi.string().required(),
    order: Joi.string().valid("ascend", "descend").optional(),
  }).required(),

  organizerId: positiveIntegerSchema.required(),
});

const addUserSchema = Joi.object({
  email: nameSchema.required(),
  organizerId: positiveIntegerSchema.required(),
  updaterUserId: positiveIntegerSchema.required(),
  userName: nameSchema.required(),
  userSports: Joi.array().items(Joi.number().integer().min(1)).required(),
  userTypeId: positiveIntegerSchema.required(),
});

const updateUserBodySchema = Joi.object({
  email: nameSchema.required(),
  updaterUserId: positiveIntegerSchema.required(),
  userName: nameSchema.required(),
  userSports: Joi.array().items(Joi.number().integer().min(1)).required(),
  userTypeId: positiveIntegerSchema.required(),
});

const updateUserParamsSchema = Joi.object({
  userId: positiveIntegerSchema.required(),
});

const deleteUserParamsSchema = Joi.object({
  userId: positiveIntegerSchema.required(),
});

const deleteUserBodySchema = Joi.object({
  updaterUserId: positiveIntegerSchema.required(),
});

module.exports = {
  getUsersSchema,
  addUserSchema,
  updateUserParamsSchema,
  updateUserBodySchema,
  deleteUserParamsSchema,
  deleteUserBodySchema,
};
