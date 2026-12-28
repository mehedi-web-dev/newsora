import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  generateRawSessionToken,
  getSessionCookieOptions,
  hashSessionToken,
} from "@/lib/auth/session";
import { getMongoUri } from "@/lib/db/env";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize";

describe("Auth & Security", () => {
  it("hashes and verifies passwords with bcryptjs", async () => {
    const hash = await hashPassword("EditorialPass#2026");
    expect(hash).not.toBe("EditorialPass#2026");
    expect(await verifyPassword("EditorialPass#2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("generates and HMAC-hashes session tokens without storing raw tokens", () => {
    const tokenA = generateRawSessionToken();
    const tokenB = generateRawSessionToken();
    expect(tokenA).not.toBe(tokenB);
    expect(tokenA.length).toBe(64);

    const hashA1 = hashSessionToken(tokenA);
    const hashA2 = hashSessionToken(tokenA);
    expect(hashA1).toBe(hashA2);
    expect(hashA1).not.toBe(tokenA);
  });

  it("configures HTTP-only SameSite session cookie options", () => {
    const expires = new Date(Date.now() + 60_000);
    const opts = getSessionCookieOptions(expires);
    expect(opts.httpOnly).toBe(true);
    expect(opts.sameSite).toBe("lax");
    expect(opts.path).toBe("/");
  });

  it("validates CSRF origin for mutating requests", () => {
    const validReq = new Request("http://localhost:3000/api/news", {
      method: "POST",
      headers: { origin: "http://localhost:3000", host: "localhost:3000" },
    });
    expect(() => verifyCsrfOrigin(validReq)).not.toThrow();

    const evilReq = new Request("http://localhost:3000/api/news", {
      method: "POST",
      headers: { origin: "https://evil.example", host: "localhost:3000" },
    });
    expect(() => verifyCsrfOrigin(evilReq)).toThrow();
  });

  it("throws a clear error when MONGODB_URI is missing", () => {
    const prev = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;
    expect(() => getMongoUri()).toThrow(/MONGODB_URI/);
    if (prev !== undefined) process.env.MONGODB_URI = prev;
  });

  it("sanitizes dangerous HTML tags, event handlers, and javascript URIs", () => {
    const dirty =
      '<p onclick="alert(1)">Safe</p><script>steal()</script><a href="javascript:alert(2)">Link</a>';
    const clean = sanitizeEditorialHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick=");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Safe</p>");
  });
});
