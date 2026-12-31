import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRecordAuditLog,
  mockRateLimitDeleteOne,
  mockRateLimitFindOneAndUpdate,
  mockLockCreate,
  mockLockUpdateOne,
  mockLockDeleteOne,
  mockUserFindOne,
  mockUserCreate,
  mockNewsFind,
  mockNewsFindOneAndUpdate,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRecordAuditLog: vi.fn(),
  mockRateLimitDeleteOne: vi.fn(),
  mockRateLimitFindOneAndUpdate: vi.fn(),
  mockLockCreate: vi.fn(),
  mockLockUpdateOne: vi.fn(),
  mockLockDeleteOne: vi.fn(),
  mockUserFindOne: vi.fn(),
  mockUserCreate: vi.fn(),
  mockNewsFind: vi.fn(),
  mockNewsFindOneAndUpdate: vi.fn(),
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
  disconnectFromDatabase: vi.fn(),
}));

vi.mock("@/services/audit.service", () => ({
  recordAuditLog: mockRecordAuditLog,
}));

vi.mock("@/models/RateLimit", () => ({
  RateLimitModel: {
    deleteOne: mockRateLimitDeleteOne,
    findOneAndUpdate: mockRateLimitFindOneAndUpdate,
  },
}));

vi.mock("@/models/SystemSetupLock", () => ({
  SystemSetupLockModel: {
    create: mockLockCreate,
    updateOne: mockLockUpdateOne,
    deleteOne: mockLockDeleteOne,
  },
}));

vi.mock("@/models/User", () => ({
  UserModel: {
    findOne: mockUserFindOne,
    create: mockUserCreate,
  },
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    find: mockNewsFind,
    findOneAndUpdate: mockNewsFindOneAndUpdate,
  },
}));

import { GET as cronPublishGet } from "@/app/api/cron/publish-scheduled/route";
import robots from "@/app/robots";
import { provisionInitialSuperAdmin } from "@/lib/auth/create-admin";
import { getMongoUri, validateProductionEnv } from "@/lib/db/env";
import { loadLocalEnv } from "@/lib/db/load-env";
import { runPreflightCheck } from "@/lib/db/preflight";
import { canTransitionArticleStatus } from "@/lib/permissions/rbac";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  publishDueScheduledArticles,
  verifyCronAuthorization,
} from "@/services/scheduler.service";

describe("Phase 6 Production Readiness", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
    mockRecordAuditLog.mockResolvedValue({});
    mockRateLimitDeleteOne.mockResolvedValue({});
  });

  it("enforces distributed MongoDB-backed rate limiting", async () => {
    const future = new Date(Date.now() + 60_000);
    mockRateLimitFindOneAndUpdate.mockResolvedValueOnce({
      count: 3,
      expiresAt: future,
    });

    const ok = await checkRateLimit("login:1.2.3.4:a@b.com", 5, 60_000);
    expect(ok.allowed).toBe(true);
    expect(ok.remaining).toBe(2);

    mockRateLimitFindOneAndUpdate.mockResolvedValueOnce({
      count: 6,
      expiresAt: future,
    });
    const blocked = await checkRateLimit("login:1.2.3.4:a@b.com", 5, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("creates initial SUPER_ADMIN with atomic setup-lock and blocks concurrent or repeated setup", async () => {
    const createdId = new mongoose.Types.ObjectId().toString();
    mockLockCreate.mockResolvedValueOnce({ _id: "super_admin_setup" });
    mockUserFindOne.mockResolvedValueOnce(null);
    mockUserCreate.mockResolvedValueOnce({
      _id: createdId,
      email: "chief@newsora.example",
      role: "SUPER_ADMIN",
    });
    mockLockUpdateOne.mockResolvedValueOnce({});

    const result = await provisionInitialSuperAdmin({
      name: "Chief Editor",
      email: "chief@newsora.example",
      password: "VeryStrongPassword#2026",
    });

    expect(result.created).toBe(true);
    expect(result.role).toBe("SUPER_ADMIN");
    expect("passwordHash" in result).toBe(false);

    // Concurrent/repeated setup triggers duplicate key 11000 on lock
    mockLockCreate.mockRejectedValueOnce({ code: 11000 });
    await expect(
      provisionInitialSuperAdmin({
        name: "Another",
        email: "another@newsora.example",
        password: "VeryStrongPassword#2026",
      }),
    ).rejects.toThrow(/already completed or currently in progress/i);
  });

  it("verifies CRON_SECRET and rejects unauthorized cron requests", async () => {
    const prevCron = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "cron-secret-value-at-least-16-chars";

    expect(() => verifyCronAuthorization(null)).toThrow(/Missing cron authorization/);
    expect(() => verifyCronAuthorization("Bearer wrong-secret")).toThrow(
      /Invalid cron authorization/,
    );
    expect(() =>
      verifyCronAuthorization("Bearer cron-secret-value-at-least-16-chars"),
    ).not.toThrow();

    const unauthRes = await cronPublishGet(
      new Request("http://localhost:3000/api/cron/publish-scheduled"),
    );
    expect(unauthRes.status).toBe(401);

    if (prevCron !== undefined) process.env.CRON_SECRET = prevCron;
    else delete process.env.CRON_SECRET;
  });

  it("publishes due scheduled articles idempotently without duplicate publication", async () => {
    const dueId1 = new mongoose.Types.ObjectId().toString();
    const dueId2 = new mongoose.Types.ObjectId().toString();
    const creatorId = new mongoose.Types.ObjectId().toString();
    const dueAt = new Date(Date.now() - 60_000);

    mockNewsFind.mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: dueId1, scheduledAt: dueAt, createdBy: creatorId },
          { _id: dueId2, scheduledAt: dueAt, createdBy: creatorId },
        ]),
      }),
    });

    // Simulate first article published by this worker, second already claimed by concurrent worker (null)
    mockNewsFindOneAndUpdate
      .mockResolvedValueOnce({ _id: dueId1, status: "PUBLISHED" })
      .mockResolvedValueOnce(null);

    const summary = await publishDueScheduledArticles(new Date());
    expect(summary.checked).toBe(2);
    expect(summary.publishedCount).toBe(1);
    expect(summary.publishedIds).toEqual([dueId1]);
    expect(mockRecordAuditLog).toHaveBeenCalledTimes(1);
  });

  it("reports missing production environment variables cleanly", () => {
    const prevMongo = process.env.MONGODB_URI;
    const prevSecret = process.env.SESSION_SECRET;
    delete process.env.MONGODB_URI;
    delete process.env.SESSION_SECRET;

    const check = validateProductionEnv();
    expect(check.valid).toBe(false);
    expect(check.missing).toContain("MONGODB_URI");

    const preflight = runPreflightCheck();
    expect(preflight.ready).toBe(false);
    expect(
      preflight.checks.find((c) => c.name === "MONGODB_URI")?.status,
    ).toBe("MISSING");

    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    if (prevSecret !== undefined) process.env.SESSION_SECRET = prevSecret;
  });

  it("configures robots.txt rules and allows scheduling from APPROVED", () => {
    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toContain("/sitemap.xml");
    expect(canTransitionArticleStatus("APPROVED", "schedule")).toBe(true);
    expect(canTransitionArticleStatus("DRAFT", "schedule")).toBe(false);
  });

  it("loads .env.local and .env without overwriting existing process.env values", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "newsora-env-"));
    fs.writeFileSync(
      path.join(tmpDir, ".env"),
      'TEST_MONGO_A="from-env"\nTEST_MONGO_B=from-env\n',
    );
    fs.writeFileSync(
      path.join(tmpDir, ".env.local"),
      "TEST_MONGO_A=from-env-local\n",
    );

    const prevA = process.env.TEST_MONGO_A;
    const prevB = process.env.TEST_MONGO_B;
    const prevMongo = process.env.MONGODB_URI;
    delete process.env.TEST_MONGO_A;
    process.env.TEST_MONGO_B = "already-exported";
    delete process.env.MONGODB_URI;

    try {
      const loaded = loadLocalEnv(tmpDir);
      expect(loaded).toEqual([".env.local", ".env"]);
      expect(process.env.TEST_MONGO_A).toBe("from-env-local");
      expect(process.env.TEST_MONGO_B).toBe("already-exported");
      expect(() => getMongoUri()).toThrow(/MONGODB_URI/);
    } finally {
      if (prevA !== undefined) process.env.TEST_MONGO_A = prevA;
      else delete process.env.TEST_MONGO_A;
      if (prevB !== undefined) process.env.TEST_MONGO_B = prevB;
      else delete process.env.TEST_MONGO_B;
      if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("configures vercel.json cron with a Vercel Hobby-compatible daily schedule", () => {
    const vercelConfigPath = path.resolve(process.cwd(), "vercel.json");
    const raw = fs.readFileSync(vercelConfigPath, "utf8");
    const parsed = JSON.parse(raw) as {
      crons?: Array<{ path: string; schedule: string }>;
    };

    const cron = parsed.crons?.find(
      (entry) => entry.path === "/api/cron/publish-scheduled",
    );
    expect(cron).toBeDefined();
    expect(cron?.schedule).toBe("0 0 * * *");

    // Verify minute and hour fields are fixed numbers (once-per-day) and not sub-daily */N or *
    const [minute, hour] = (cron?.schedule ?? "").split(/\s+/);
    expect(/^\d+$/.test(minute)).toBe(true);
    expect(/^\d+$/.test(hour)).toBe(true);
  });
});
