import { z } from "zod";

const blankToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const optionalString = z.preprocess(blankToUndefined, z.string().min(1).optional());
const flag = z.preprocess(blankToUndefined, z.enum(["true", "false"]).default("false"));

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.preprocess(blankToUndefined, z.url().default("http://localhost:3000")),
  NEXT_PUBLIC_SITE_URL: z.preprocess(blankToUndefined, z.url().default("http://localhost:3000")),
  MONGODB_URI: optionalString,
  MONGODB_DB_NAME: z.preprocess(blankToUndefined, z.string().min(1).default("lake_house_koggala")),
  AUTH_SECRET: optionalString,
  CLOUDINARY_CLOUD_NAME: optionalString,
  CLOUDINARY_API_KEY: optionalString,
  CLOUDINARY_API_SECRET: optionalString,
  INITIAL_ADMIN_EMAIL: optionalString,
  INITIAL_ADMIN_PASSWORD: optionalString,
  SMTP_HOST: optionalString,
  SMTP_PORT: optionalString,
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,
  EMAIL_FROM: optionalString,
  CRON_SECRET: optionalString,
  SITE_INDEXING_ENABLED: flag,
  NEWSLETTER_ENABLED: flag,
  ALLOW_PRODUCTION_ADMIN_INIT: flag,
  BOOKING_ENGINE_ENABLED: flag,
});

export type AppEnv = z.infer<typeof envSchema>;

export type IntegrationStatus = "configured" | "unconfigured";

let cached: AppEnv | null = null;

export function getServerEnv(): AppEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Environment configuration is invalid. ${details}`);
  }
  cached = parsed.data;
  return cached;
}

export function resetEnvCache() {
  cached = null;
}

export function isDatabaseConfigured(env: AppEnv = getServerEnv()) {
  return Boolean(env.MONGODB_URI);
}

export function isAuthConfigured(env: AppEnv = getServerEnv()) {
  return Boolean(env.MONGODB_URI && env.AUTH_SECRET);
}

export function isCloudinaryConfigured(env: AppEnv = getServerEnv()) {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

export function isEmailConfigured(env: AppEnv = getServerEnv()) {
  return Boolean(env.SMTP_HOST && env.SMTP_PORT && env.EMAIL_FROM);
}

export function isIndexingEnabled(env: AppEnv = getServerEnv()) {
  return env.SITE_INDEXING_ENABLED === "true";
}

export function isNewsletterEnabled(env: AppEnv = getServerEnv()) {
  return env.NEWSLETTER_ENABLED === "true";
}

export function isBookingEngineDeploymentEnabled(env: AppEnv = getServerEnv()) {
  return env.BOOKING_ENGINE_ENABLED === "true";
}

export function integrationSnapshot(env: AppEnv = getServerEnv()) {
  return {
    database: (isDatabaseConfigured(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
    authentication: (isAuthConfigured(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
    cloudinary: (isCloudinaryConfigured(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
    email: (isEmailConfigured(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
    newsletter: (isNewsletterEnabled(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
    indexing: (isIndexingEnabled(env) ? "configured" : "unconfigured") satisfies IntegrationStatus,
  };
}
