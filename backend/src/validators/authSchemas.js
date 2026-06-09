import Joi from 'joi';

export const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    email: Joi.string().trim().lowercase().email().max(120).required(),
    password: Joi.string().min(8).max(128).required()
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true)
});

export const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().trim().lowercase().email().required(),
    password: Joi.string().required()
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true)
});
