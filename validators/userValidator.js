const Joi = require('joi');

const userSchema = Joi.object({
  first_name: Joi.string().required(),
  last_name: Joi.string().required(),
  email: Joi.string().email().required(),
  image: Joi.string().allow(null,'').optional(),
});

module.exports = userSchema;
