import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockRedirect,
  mockGetAuthenticatedUser,
  mockRequireAuthenticatedUser,
  mockConnectToDatabase,
  mockMediaFindById,
  mockNewsCountDocuments,
  mockUserFindById,
  mockRecordAuditLog,
} = vi.hoisted(() => ({
  mockRedirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT:/admin/login");
  }),
  mockGetAuthenticatedUser: vi.fn(),
  mockRequireAuthenticatedUser: vi.fn(),
  mockConnectToDatabase: vi.fn(),
  mockMediaFindById: vi.fn(),
  mockNewsCountDocuments: vi.fn(),
  mockUserFindById: vi.fn(),
  mockRecordAuditLog: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedUser: mockGetAuthenticatedUser,
  requireAuthenticatedUser: mockRequireAuthenticatedUser,
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
}));

vi.mock("@/services/audit.service", () => ({
  recordAuditLog: mockRecordAuditLog,
}));

vi.mock("@/models/Media", () => ({
  MediaModel: {
    findById: mockMediaFindById,
  },
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    countDocuments: mockNewsCountDocuments,
  },
}));

vi.mock("@/models/User", () => ({
  UserModel: {
    findById: mockUserFindById,
  },
}));

import ProtectedAdminLayout from "@/app/admin/(dashboard)/layout";
import AdminReviewPage from "@/app/admin/(dashboard)/review/page";
import AdminUsersPage from "@/app/admin/(dashboard)/users/page";
import { PATCH as updateProfile } from "@/app/api/auth/profile/route";
import { hashPassword } from "@/lib/auth/password";
import { getDashboardOverview } from "@/services/dashboard.service";
import {
  createCloudinaryUploadSignature,
  deleteMediaRecord,
} from "@/services/media.service";
import type { AuthUser } from "@/types/backend";

const journalist: AuthUser = {
  id: new mongoose.Types.ObjectId().toString(),
  name: "Journalist One",
  email: "j1@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

describe("Phase 5 Editorial CMS", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
    mockRecordAuditLog.mockResolvedValue({});
  });

  it("redirects unauthenticated visitors from protected /admin layout to /admin/login", async () => {
    mockGetAuthenticatedUser.mockResolvedValue(null);
    await expect(
      ProtectedAdminLayout({ children: "secret" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin/login");
  });

  it("returns Access Denied for JOURNALIST on /admin/review and /admin/users", async () => {
    mockGetAuthenticatedUser.mockResolvedValue(journalist);

    const reviewResult = await AdminReviewPage();
    expect(JSON.stringify(reviewResult)).toContain("Access Denied");

    const usersResult = await AdminUsersPage();
    expect(JSON.stringify(usersResult)).toContain("Access Denied");
  });

  it("returns unconfigured dashboard state gracefully when MONGODB_URI is absent", async () => {
    const prev = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;

    const overview = await getDashboardOverview(journalist);
    expect(overview.configured).toBe(false);
    expect(overview.counts.total).toBe(0);

    if (prev !== undefined) process.env.MONGODB_URI = prev;
  });

  it("prevents deleting media referenced by published articles", async () => {
    const mediaId = new mongoose.Types.ObjectId().toString();
    mockMediaFindById.mockResolvedValue({
      _id: mediaId,
      uploadedBy: journalist.id,
      url: "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg",
      deleteOne: vi.fn(),
    });
    mockNewsCountDocuments.mockResolvedValue(1);

    await expect(deleteMediaRecord(mediaId, journalist)).rejects.toThrow(
      /referenced by published articles/i,
    );
  });

  it("handles Cloudinary signature generation when unconfigured vs configured", () => {
    const prevName = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;

    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    expect(() => createCloudinaryUploadSignature()).toThrow(
      /Cloudinary credentials are not configured/,
    );

    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "123456";
    process.env.CLOUDINARY_API_SECRET = "super-secret";

    const signed = createCloudinaryUploadSignature("newsora/editorial");
    expect(signed.cloudName).toBe("demo-cloud");
    expect(signed.signature).toMatch(/^[a-f0-9]{40}$/);

    if (prevName !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevName;
    else delete process.env.CLOUDINARY_CLOUD_NAME;
    if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
    else delete process.env.CLOUDINARY_API_KEY;
    if (prevSecret !== undefined) process.env.CLOUDINARY_API_SECRET = prevSecret;
    else delete process.env.CLOUDINARY_API_SECRET;
  });

  it("verifies current password before updating password in PATCH /api/auth/profile", async () => {
    mockRequireAuthenticatedUser.mockResolvedValue(journalist);
    const currentHash = await hashPassword("OldPassword#123");
    const userDoc = {
      _id: journalist.id,
      name: journalist.name,
      email: journalist.email,
      role: journalist.role,
      passwordHash: currentHash,
      save: vi.fn().mockResolvedValue(true),
      toJSON: () => ({ id: journalist.id, name: "Updated Name" }),
    };

    mockUserFindById.mockReturnValue({
      select: vi.fn().mockResolvedValue(userDoc),
    });

    const badRes = await updateProfile(
      new Request("http://localhost:3000/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: "WrongPassword#123",
          newPassword: "NewPassword#456",
        }),
      }),
    );
    expect(badRes.status).toBe(400);

    const okRes = await updateProfile(
      new Request("http://localhost:3000/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: "Updated Name",
          currentPassword: "OldPassword#123",
          newPassword: "NewPassword#456",
        }),
      }),
    );
    expect(okRes.status).toBe(200);
    expect(userDoc.save).toHaveBeenCalledTimes(1);
  });
});
