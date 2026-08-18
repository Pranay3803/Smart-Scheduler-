import Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  APP_URL: Joi.string().uri().required(),
  FRONTEND_URL: Joi.string().uri().required(),
  CORS_ORIGINS: Joi.string().required(),

  DATABASE_URL: Joi.string().required(),
  DATABASE_POOL_MIN: Joi.number().integer().min(0).default(5),
  DATABASE_POOL_MAX: Joi.number().integer().min(Joi.ref('DATABASE_POOL_MIN')).default(20),

  REDIS_URL: Joi.string().uri({ scheme: ['redis', 'rediss'] }).required(),
  REDIS_TTL_DEFAULT: Joi.number().integer().min(0).default(300),

  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.number().integer().positive().default(900),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.number().integer().positive().default(604_800),

  AWS_ACCESS_KEY_ID: Joi.string().required(),
  AWS_SECRET_ACCESS_KEY: Joi.string().required(),
  AWS_REGION: Joi.string().required(),
  AWS_S3_BUCKET: Joi.string().required(),
  AWS_CLOUDFRONT_URL: Joi.string().uri().allow('').optional(),

  SENDGRID_API_KEY: Joi.string().required(),
  EMAIL_FROM: Joi.string().email().required(),
  EMAIL_FROM_NAME: Joi.string().required(),

  FIREBASE_PROJECT_ID: Joi.string().required(),
  FIREBASE_PRIVATE_KEY: Joi.string().required(),
  FIREBASE_CLIENT_EMAIL: Joi.string().email().required(),

  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_CLIENT_SECRET: Joi.string().required(),

  SENTRY_DSN: Joi.string().uri().allow('').optional(),

  RATE_LIMIT_WINDOW_MS: Joi.number().integer().positive().default(60_000),
  RATE_LIMIT_MAX: Joi.number().integer().positive().default(100),
  AUTH_RATE_LIMIT_MAX: Joi.number().integer().positive().default(10),
  AUTH_RATE_LIMIT_WINDOW_MS: Joi.number().integer().positive().default(900_000),

  BCRYPT_SALT_ROUNDS: Joi.number().integer().min(4).max(31).default(12),

  FEATURE_SOCIAL_LOGIN: Joi.boolean().truthy('true').falsy('false').default(false),
  FEATURE_DARK_MODE: Joi.boolean().truthy('true').falsy('false').default(false),
  FEATURE_FILE_ATTACHMENTS: Joi.boolean().truthy('true').falsy('false').default(false)
})
  .required()
  .unknown(false);
