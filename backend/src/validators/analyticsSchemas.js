import Joi from 'joi';

export const analyticsQuerySchema = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object({
    range: Joi.string().valid('today', 'week', 'month', 'custom').default('week'),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().optional()
  }).required(),
  params: Joi.object().unknown(true)
});

export const weeklyReportQuerySchema = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object({
    weekStart: Joi.date().iso().optional(),
    format: Joi.string().valid('json', 'pdf').default('json')
  }).required(),
  params: Joi.object().unknown(true)
});
