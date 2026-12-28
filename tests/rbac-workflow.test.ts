import { describe, expect, it } from "vitest";
import {
  canAssignRole,
  canDeleteAuthors,
  canDeleteNews,
  canEditNews,
  canReviewOrPublishNews,
  canTransitionArticleStatus,
} from "@/lib/permissions/rbac";
import type { AuthUser } from "@/types/backend";

const journalist: AuthUser = {
  id: "user-journalist-1",
  name: "Journalist One",
  email: "j1@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

const editor: AuthUser = {
  id: "user-editor-1",
  name: "Editor One",
  email: "e1@newsora.example",
  role: "EDITOR",
  status: "ACTIVE",
};

describe("RBAC & Publishing Workflow", () => {
  it("prevents ADMIN from assigning SUPER_ADMIN role", () => {
    expect(canAssignRole("ADMIN", "EDITOR")).toBe(true);
    expect(canAssignRole("ADMIN", "SUPER_ADMIN")).toBe(false);
    expect(canAssignRole("SUPER_ADMIN", "SUPER_ADMIN")).toBe(true);
  });

  it("restricts publishing and deletion permissions by role", () => {
    expect(canReviewOrPublishNews("JOURNALIST")).toBe(false);
    expect(canReviewOrPublishNews("CONTRIBUTOR")).toBe(false);
    expect(canReviewOrPublishNews("EDITOR")).toBe(true);
    expect(canDeleteNews("EDITOR")).toBe(false);
    expect(canDeleteNews("ADMIN")).toBe(true);
    expect(canDeleteAuthors("EDITOR")).toBe(false);
    expect(canDeleteAuthors("ADMIN")).toBe(true);
  });

  it("allows journalists to edit only their own DRAFT or REJECTED articles", () => {
    expect(
      canEditNews(journalist, { createdBy: journalist.id, status: "DRAFT" }),
    ).toBe(true);
    expect(
      canEditNews(journalist, { createdBy: journalist.id, status: "PUBLISHED" }),
    ).toBe(false);
    expect(
      canEditNews(journalist, { createdBy: "someone-else", status: "DRAFT" }),
    ).toBe(false);
    expect(
      canEditNews(editor, { createdBy: journalist.id, status: "PENDING_REVIEW" }),
    ).toBe(true);
  });

  it("enforces valid editorial state transitions", () => {
    expect(canTransitionArticleStatus("DRAFT", "submit")).toBe(true);
    expect(canTransitionArticleStatus("DRAFT", "publish")).toBe(false);
    expect(canTransitionArticleStatus("PENDING_REVIEW", "approve")).toBe(true);
    expect(canTransitionArticleStatus("PENDING_REVIEW", "reject")).toBe(true);
    expect(canTransitionArticleStatus("PENDING_REVIEW", "publish")).toBe(false);
    expect(canTransitionArticleStatus("APPROVED", "publish")).toBe(true);
    expect(canTransitionArticleStatus("PUBLISHED", "archive")).toBe(true);
  });
});
