type NodeEnv = 'development' | 'production' | 'test';

const toNumber = (value: string | undefined, fallback: number): number => {
  if (!value) {
    return fallback;
  }

  return Number(value);
};

const toBoolean = (value: string | undefined, fallback = false): boolean => {
  if (!value) {
    return fallback;
  }

  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
};

const toStringList = (value: string | undefined): string[] => {
  if (!value) {
    return [];
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export type AppConfig = {
  app: {
    nodeEnv: NodeEnv;
    port: number;
    appUrl: string;
    frontendUrl: string;
    corsOrigins: string[];
    sentryDsn?: string;
    bcryptSaltRounds: number;
    features: {
      socialLogin: boolean;
      darkMode: boolean;
      fileAttachments: boolean;
    };
  };
  database: {
    url: string;
    poolMin: number;
    poolMax: number;
  };
  redis: {
    url: string;
    ttlDefault: number;
  };
  jwt: {
    secret: string;
    expiresIn: number;
    refreshSecret: string;
    refreshExpiresIn: number;
  };
  aws: {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    s3Bucket: string;
    cloudfrontUrl?: string;
  };
  email: {
    sendgridApiKey: string;
    from: string;
    fromName: string;
  };
  firebase: {
    projectId: string;
    privateKey: string;
    clientEmail: string;
  };
  oauth: {
    googleClientId: string;
    googleClientSecret: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
    authWindowMs: number;
    authMax: number;
  };
};

export default (): AppConfig => ({
  app: {
    nodeEnv: (process.env.NODE_ENV ?? 'development') as NodeEnv,
    port: toNumber(process.env.PORT, 3000),
    appUrl: process.env.APP_URL ?? 'http://localhost:3000',
    frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3001',
    corsOrigins: toStringList(process.env.CORS_ORIGINS),
    sentryDsn: process.env.SENTRY_DSN,
    bcryptSaltRounds: toNumber(process.env.BCRYPT_SALT_ROUNDS, 12),
    features: {
      socialLogin: toBoolean(process.env.FEATURE_SOCIAL_LOGIN),
      darkMode: toBoolean(process.env.FEATURE_DARK_MODE),
      fileAttachments: toBoolean(process.env.FEATURE_FILE_ATTACHMENTS)
    }
  },
  database: {
    url: process.env.DATABASE_URL ?? '',
    poolMin: toNumber(process.env.DATABASE_POOL_MIN, 5),
    poolMax: toNumber(process.env.DATABASE_POOL_MAX, 20)
  },
  redis: {
    url: process.env.REDIS_URL ?? '',
    ttlDefault: toNumber(process.env.REDIS_TTL_DEFAULT, 300)
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? '',
    expiresIn: toNumber(process.env.JWT_EXPIRES_IN, 900),
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    refreshExpiresIn: toNumber(process.env.JWT_REFRESH_EXPIRES_IN, 604_800)
  },
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
    region: process.env.AWS_REGION ?? '',
    s3Bucket: process.env.AWS_S3_BUCKET ?? '',
    cloudfrontUrl: process.env.AWS_CLOUDFRONT_URL
  },
  email: {
    sendgridApiKey: process.env.SENDGRID_API_KEY ?? '',
    from: process.env.EMAIL_FROM ?? '',
    fromName: process.env.EMAIL_FROM_NAME ?? ''
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID ?? '',
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') ?? '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? ''
  },
  oauth: {
    googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ''
  },
  rateLimit: {
    windowMs: toNumber(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
    max: toNumber(process.env.RATE_LIMIT_MAX, 100),
    authWindowMs: toNumber(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 900_000),
    authMax: toNumber(process.env.AUTH_RATE_LIMIT_MAX, 10)
  }
});
