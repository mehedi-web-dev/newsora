import type { ArticleStatus, AuthUser, UserRole } from "@/types/backend";

export function canCreateNews(role: UserRole): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "EDITOR" ||
    role === "JOURNALIST" ||
    role === "CONTRIBUTOR"
  );
}

export function canEditNews(
  user: AuthUser,
  article: { createdBy: string; status: ArticleStatus },
): boolean {
  if (
    user.role === "SUPER_ADMIN" ||
    user.role === "ADMIN" ||
    user.role === "EDITOR"
  ) {
    return true;
  }

  if (user.role === "JOURNALIST" || user.role === "CONTRIBUTOR") {
    return (
      article.createdBy === user.id &&
      (article.status === "DRAFT" || article.status === "REJECTED")
    );
  }

  return false;
}

export function canDeleteNews(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canViewRevisions(
  user: AuthUser,
  article: { createdBy: string },
): boolean {
  if (
    user.role === "SUPER_ADMIN" ||
    user.role === "ADMIN" ||
    user.role === "EDITOR"
  ) {
    return true;
  }

  if (user.role === "JOURNALIST" || user.role === "CONTRIBUTOR") {
    return article.createdBy === user.id;
  }

  return false;
}

export function canRestoreRevision(
  user: AuthUser,
  article: { createdBy: string; status: ArticleStatus },
): boolean {
  return canEditNews(user, article);
}

export function canSubmitNews(
  user: AuthUser,
  articleCreatedBy: string,
): boolean {
  if (
    user.role === "SUPER_ADMIN" ||
    user.role === "ADMIN" ||
    user.role === "EDITOR"
  ) {
    return true;
  }
  return articleCreatedBy === user.id;
}

export function canReviewOrPublishNews(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "EDITOR";
}

export function canReadNonPublicNews(role: UserRole): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "EDITOR" ||
    role === "JOURNALIST" ||
    role === "CONTRIBUTOR"
  );
}

export function canManageCategories(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "EDITOR";
}

export function canDeleteCategories(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canManageAuthors(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "EDITOR";
}

export function canDeleteAuthors(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canManageUsers(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canViewAnalytics(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "EDITOR";
}

export function canAssignRole(actorRole: UserRole, targetRole: UserRole): boolean {
  if (actorRole === "SUPER_ADMIN") {
    return true;
  }
  if (actorRole === "ADMIN") {
    return targetRole !== "SUPER_ADMIN";
  }
  return false;
}

export function canUploadMedia(role: UserRole): boolean {
  return canCreateNews(role);
}

export function canDeleteMedia(user: AuthUser, uploadedBy: string): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "ADMIN") {
    return true;
  }
  return uploadedBy === user.id;
}

export type WorkflowAction =
  | "submit"
  | "approve"
  | "reject"
  | "schedule"
  | "publish"
  | "archive";

const allowedTransitions: Record<WorkflowAction, readonly ArticleStatus[]> = {
  submit: ["DRAFT", "REJECTED"],
  approve: ["PENDING_REVIEW"],
  reject: ["PENDING_REVIEW"],
  schedule: ["APPROVED", "SCHEDULED"],
  publish: ["APPROVED", "SCHEDULED"],
  archive: ["DRAFT", "APPROVED", "PUBLISHED", "REJECTED", "SCHEDULED"],
};

export function canTransitionArticleStatus(
  currentStatus: ArticleStatus,
  action: WorkflowAction,
): boolean {
  return allowedTransitions[action].includes(currentStatus);
}
