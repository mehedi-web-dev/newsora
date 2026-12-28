import { hashPassword } from "@/lib/auth/password";
import { connectToDatabase, disconnectFromDatabase } from "@/lib/db/mongoose";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

export async function bootstrapSuperAdmin() {
  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, and BOOTSTRAP_ADMIN_PASSWORD must be set in environment variables.",
    );
  }

  if (password.length < 12) {
    throw new Error(
      "BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters long.",
    );
  }

  await connectToDatabase();

  const existingSuperAdmin = await UserModel.findOne({ role: "SUPER_ADMIN" });
  if (existingSuperAdmin) {
    return {
      created: false,
      reason: "A SUPER_ADMIN account already exists. Bootstrap skipped.",
    };
  }

  const passwordHash = await hashPassword(password);
  const created = await UserModel.create({
    name,
    email,
    passwordHash,
    role: "SUPER_ADMIN",
    status: "ACTIVE",
  });

  await recordAuditLog({
    actorId: String(created._id),
    actorRole: "SUPER_ADMIN",
    action: "BOOTSTRAP_SUPER_ADMIN",
    resourceType: "USER",
    resourceId: String(created._id),
  });

  return {
    created: true,
    userId: String(created._id),
    email: created.email,
  };
}

if (require.main === module) {
  bootstrapSuperAdmin()
    .then((result) => {
      console.log("[Newsora Bootstrap]", result);
    })
    .catch((err) => {
      console.error("[Newsora Bootstrap Failed]", err.message);
      process.exitCode = 1;
    })
    .finally(() => disconnectFromDatabase());
}
