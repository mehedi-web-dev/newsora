import crypto from "node:crypto";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { getCronSecret } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { AppError } from "@/lib/security/errors";
import { NewsModel } from "@/models/News";
import { recordAuditLog } from "@/services/audit.service";

export function verifyCronAuthorization(authHeader: string | null): void {
  let expectedSecret: string;
  try {
    expectedSecret = getCronSecret();
  } catch {
    throw new AppError(
      503,
      "CRON_NOT_CONFIGURED",
      "CRON_SECRET is not configured on the server.",
    );
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "UNAUTHORIZED", "Missing cron authorization.");
  }

  const provided = authHeader.slice("Bearer ".length).trim();
  const expectedBuf = Buffer.from(expectedSecret, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid cron authorization.");
  }
}

/**
 * Idempotent, concurrency-safe scheduled publishing sweep.
 * Only transitions articles with status="SCHEDULED" AND reviewStatus="APPROVED"
 * whose `scheduledAt` is due (<= now). Atomic `findOneAndUpdate` guarantees
 * concurrent cron invocations cannot publish the same article twice.
 */
export async function publishDueScheduledArticles(now = new Date()) {
  await connectToDatabase();

  const dueCandidates = await NewsModel.find({
    status: "SCHEDULED",
    reviewStatus: "APPROVED",
    scheduledAt: { $lte: now },
  })
    .select("_id scheduledAt createdBy")
    .lean();

  const publishedIds: string[] = [];

  for (const candidate of dueCandidates) {
    const updated = await NewsModel.findOneAndUpdate(
      {
        _id: candidate._id,
        status: "SCHEDULED",
        reviewStatus: "APPROVED",
        scheduledAt: { $lte: now },
      },
      {
        $set: {
          status: "PUBLISHED",
          publishedAt: candidate.scheduledAt ?? now,
        },
        $push: {
          reviewHistory: {
            action: "SCHEDULED_PUBLISH",
            actorId: candidate.createdBy,
            actorRole: "SYSTEM_CRON",
            note: "Published automatically by scheduled cron.",
            at: now,
          },
        },
      },
      { new: true },
    );

    if (updated) {
      const id = String(updated._id);
      publishedIds.push(id);

      await recordAuditLog({
        actorId: String(candidate.createdBy),
        actorRole: "SYSTEM_CRON",
        action: "NEWS_SCHEDULED_PUBLISH",
        resourceType: "NEWS",
        resourceId: id,
        metadata: { scheduledAt: candidate.scheduledAt },
      });

      revalidatePublicContent({ slugs: updated.slug });
    }
  }

  return {
    checked: dueCandidates.length,
    publishedCount: publishedIds.length,
    publishedIds,
    executedAt: now.toISOString(),
  };
}
