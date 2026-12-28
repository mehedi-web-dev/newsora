import { getCloudinaryConfig, getServerEnv } from "@/lib/db/env";
import { defaultLocale, locales } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const env = getServerEnv();
  const cloudinary = getCloudinaryConfig();

  const items = [
    { label: "Publication Brand", value: "NEWSORA" },
    { label: "Supported Locales", value: locales.join(", ") },
    { label: "Default Locale", value: defaultLocale },
    { label: "Application URL", value: env.APP_URL ?? "http://localhost:3000" },
    {
      label: "MongoDB Connection",
      value: env.MONGODB_URI ? "Configured" : "Not configured (MONGODB_URI missing)",
    },
    {
      label: "Cloudinary Media Storage",
      value: cloudinary.configured
        ? `Configured (${cloudinary.cloudName})`
        : "Not configured (CLOUDINARY_* missing)",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Platform Settings & Runtime Status
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Read-only view of active environment configuration and editorial defaults.
        </p>
      </header>

      <div className="max-w-3xl border border-border bg-bg">
        <dl className="divide-y divide-border text-sm">
          {items.map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4"
            >
              <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                {item.label}
              </dt>
              <dd className="font-medium text-ink sm:col-span-2">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
