import Joi from 'joi';

const trackingEntrySchema = Joi.object({
  sessionId: Joi.string().trim().max(120).optional(),
  domain: Joi.string().trim().max(180).optional(),
  url: Joi.string().trim().max(2048).allow('', null).optional(),
  title: Joi.string().trim().max(300).allow('', null).optional(),
  category: Joi.string().trim().max(80).optional(),
  productivityType: Joi.string().valid('productive', 'unproductive', 'neutral').optional(),
  duration: Joi.number().integer().min(1).max(86400).required(),
  startedAt: Joi.date().iso().required(),
  endedAt: Joi.date().iso().required(),
  source: Joi.string().valid('extension', 'manual', 'import').default('extension')
}).or('domain', 'url');

export const saveTrackingSchema = Joi.object({
  body: Joi.object({
    entries: Joi.array().items(trackingEntrySchema).min(1).max(100).required()
  }).required(),
  query: Joi.object().unknown(true),
  params: Joi.object().unknown(true)
});

export const trackingQuerySchema = Joi.object({
  body: Joi.object().unknown(true),
  query: Joi.object({
    range: Joi.string().valid('today', 'week', 'month', 'custom').default('week'),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().optional(),
    domain: Joi.string().trim().max(180).optional(),
    productivityType: Joi.string().valid('productive', 'unproductive', 'neutral').optional()
  }).required(),
  params: Joi.object().unknown(true)
});
