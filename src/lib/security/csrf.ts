import { getAppUrl } from "@/lib/db/env";
import { AppError } from "./errors";

export function verifyCsrfOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser API clients (curl/tests) may omit Origin; SameSite=Lax protects browser forms.
    return;
  }

  const requestHost = request.headers.get("host");
  const allowedOrigin = new URL(getAppUrl()).origin;

  try {
    const parsedOrigin = new URL(origin);
    const matchesAppUrl = parsedOrigin.origin === allowedOrigin;
    const matchesHost = Boolean(requestHost && parsedOrigin.host === requestHost);

    if (!matchesAppUrl && !matchesHost) {
      throw new AppError(403, "CSRF_FORBIDDEN", "Invalid request origin.");
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(403, "CSRF_FORBIDDEN", "Malformed request origin.");
  }
}
