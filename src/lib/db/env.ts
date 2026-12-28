import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URI: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(16).optional(),
  APP_URL: z.string().url().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  CRON_SECRET: z.string().min(16).optional(),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    MONGODB_URI: process.env.MONGODB_URI || undefined,
    SESSION_SECRET: process.env.SESSION_SECRET || undefined,
    APP_URL: process.env.APP_URL || undefined,
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || undefined,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || undefined,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || undefined,
    CRON_SECRET: process.env.CRON_SECRET || undefined,
  });
}

export function getMongoUri(): string {
  const { MONGODB_URI } = getServerEnv();
  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI environment variable is not configured. Please set it in your environment.",
    );
  }
  return MONGODB_URI;
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SESSION_SECRET must be at least 32 characters in production.",
      );
    }
    return secret || "newsora-dev-only-session-secret-change-in-prod-32";
  }
  return secret;
}

export function getCronSecret(): string {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "CRON_SECRET environment variable must be configured (min 16 characters).",
    );
  }
  return secret;
}

export function getAppUrl(): string {
  return process.env.APP_URL || "http://localhost:3000";
}

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const configured = Boolean(cloudName && apiKey && apiSecret);

  return {
    configured,
    cloudName: cloudName ?? "",
    apiKey: apiKey ?? "",
    apiSecret: apiSecret ?? "",
  };
}

export function isDemoFallbackEnabled(): boolean {
  const flag = process.env.ENABLE_DEMO_FALLBACK;
  if (flag === "true") return true;
  if (flag === "false") return false;
  // Disabled by default in production; enabled in dev/test only when MONGODB_URI is absent
  if (process.env.NODE_ENV === "production") return false;
  return !process.env.MONGODB_URI;
}

export function validateProductionEnv() {
  const missing: string[] = [];
  if (!process.env.MONGODB_URI) missing.push("MONGODB_URI");
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    missing.push("SESSION_SECRET (min 32 chars)");
  }
  if (!process.env.APP_URL) missing.push("APP_URL");
  if (!process.env.CRON_SECRET || process.env.CRON_SECRET.length < 16) {
    missing.push("CRON_SECRET (min 16 chars)");
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}
