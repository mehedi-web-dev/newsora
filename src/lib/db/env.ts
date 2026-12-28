import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URI: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(16).optional(),
  APP_URL: z.string().url().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    MONGODB_URI: process.env.MONGODB_URI || undefined,
    SESSION_SECRET: process.env.SESSION_SECRET || undefined,
    APP_URL: process.env.APP_URL || undefined,
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || undefined,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || undefined,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || undefined,
  });
}

export function getMongoUri(): string {
  const { MONGODB_URI } = getServerEnv();
  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI environment variable is not configured. Please set it in .env.",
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
