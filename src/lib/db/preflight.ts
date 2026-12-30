import { getCloudinaryConfig, validateProductionEnv } from "./env";
import { loadLocalEnv } from "./load-env";

export interface PreflightReport {
  ready: boolean;
  checks: Array<{
    name: string;
    status: "PASS" | "WARN" | "MISSING";
    detail: string;
  }>;
}

/**
 * Secret-free production environment preflight check.
 * Never logs or returns environment variable values.
 */
export function runPreflightCheck(): PreflightReport {
  const envCheck = validateProductionEnv();
  const cloudinary = getCloudinaryConfig();
  const appUrl = process.env.APP_URL || "";
  const demoFallback = process.env.ENABLE_DEMO_FALLBACK;

  const checks: PreflightReport["checks"] = [
    {
      name: "MONGODB_URI",
      status: process.env.MONGODB_URI ? "PASS" : "MISSING",
      detail: process.env.MONGODB_URI
        ? "Configured"
        : "Required MongoDB Atlas connection string is missing.",
    },
    {
      name: "SESSION_SECRET",
      status:
        process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
          ? "PASS"
          : "MISSING",
      detail:
        process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
          ? "Configured (>= 32 chars)"
          : "Must be at least 32 characters.",
    },
    {
      name: "APP_URL",
      status: !appUrl
        ? "MISSING"
        : appUrl.startsWith("https://")
          ? "PASS"
          : "WARN",
      detail: !appUrl
        ? "Canonical APP_URL is missing."
        : appUrl.startsWith("https://")
          ? "HTTPS canonical URL configured"
          : "Non-HTTPS URL (use https:// in Production).",
    },
    {
      name: "CRON_SECRET",
      status:
        process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16
          ? "PASS"
          : "MISSING",
      detail:
        process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16
          ? "Configured"
          : "Must be at least 16 characters (32+ recommended).",
    },
    {
      name: "CLOUDINARY_*",
      status: cloudinary.configured ? "PASS" : "WARN",
      detail: cloudinary.configured
        ? "Cloud name, API key, and API secret configured"
        : "Incomplete Cloudinary credentials (media uploads disabled).",
    },
    {
      name: "ENABLE_DEMO_FALLBACK",
      status: demoFallback === "true" ? "WARN" : "PASS",
      detail:
        demoFallback === "true"
          ? "Enabled (set to false for Production)."
          : "Disabled for live production content.",
    },
  ];

  return {
    ready: envCheck.valid,
    checks,
  };
}

if (require.main === module) {
  loadLocalEnv();
  const report = runPreflightCheck();
  console.log("Newsora — Environment Preflight Check");
  for (const c of report.checks) {
    console.log(`[${c.status}] ${c.name}: ${c.detail}`);
  }
  if (!report.ready) {
    process.exitCode = 1;
  }
}
