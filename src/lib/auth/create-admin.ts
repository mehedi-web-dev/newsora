import readline from "node:readline";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { loadLocalEnv } from "@/lib/db/load-env";
import { connectToDatabase, disconnectFromDatabase } from "@/lib/db/mongoose";
import { SystemSetupLockModel } from "@/models/SystemSetupLock";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

const SETUP_LOCK_ID = "super_admin_setup";

const adminInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Please provide a valid email address."),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters long.")
    .max(128),
});

export async function provisionInitialSuperAdmin(input: {
  name: string;
  email: string;
  password: string;
}) {
  const parsed = adminInputSchema.parse(input);
  const normalizedEmail = parsed.email.toLowerCase();

  await connectToDatabase();

  // Atomic setup-lock acquisition prevents concurrent or repeated initial setup
  try {
    await SystemSetupLockModel.create({
      _id: SETUP_LOCK_ID,
      completed: false,
      lockedAt: new Date(),
    });
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? (err as { code?: number }).code
        : undefined;
    if (code === 11000) {
      throw new Error(
        "Initial Super Admin setup is already completed or currently in progress.",
      );
    }
    throw err;
  }

  let createdUserId: string | null = null;
  try {
    const existingSuperAdmin = await UserModel.findOne({ role: "SUPER_ADMIN" });
    if (existingSuperAdmin) {
      await SystemSetupLockModel.updateOne(
        { _id: SETUP_LOCK_ID },
        { $set: { completed: true } },
      );
      throw new Error(
        "A SUPER_ADMIN account already exists. Initial setup cannot be repeated.",
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const created = await UserModel.create({
      name: parsed.name,
      email: normalizedEmail,
      passwordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    });

    createdUserId = String(created._id);

    await SystemSetupLockModel.updateOne(
      { _id: SETUP_LOCK_ID },
      { $set: { completed: true } },
    );

    await recordAuditLog({
      actorId: createdUserId,
      actorRole: "SUPER_ADMIN",
      action: "CREATE_INITIAL_SUPER_ADMIN",
      resourceType: "USER",
      resourceId: createdUserId,
    });

    return {
      created: true,
      userId: createdUserId,
      email: created.email,
      role: created.role,
    };
  } catch (error) {
    // Release lock only if user creation did not succeed
    if (!createdUserId) {
      await SystemSetupLockModel.deleteOne({
        _id: SETUP_LOCK_ID,
        completed: false,
      });
    }
    throw error;
  }
}

function promptQuestion(rl: readline.Interface, query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, (answer) => resolve(answer));
  });
}

function promptHiddenPassword(query: string): Promise<string> {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      rl.question(query, (answer) => {
        rl.close();
        resolve(answer);
      });
      return;
    }

    process.stdout.write(query);
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let password = "";
    const onData = (char: string) => {
      if (char === "\r" || char === "\n" || char === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(password);
      } else if (char === "\u0003") {
        stdin.setRawMode(false);
        process.stdout.write("\n");
        process.exit(1);
      } else if (char === "\u007f" || char === "\b") {
        if (password.length > 0) {
          password = password.slice(0, -1);
        }
      } else {
        password += char;
      }
    };

    stdin.on("data", onData);
  });
}

async function runCli() {
  loadLocalEnv();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    console.log("Newsora — Secure Initial Super Admin Provisioning");
    const name = await promptQuestion(rl, "Administrator Name: ");
    const email = await promptQuestion(rl, "Administrator Email: ");
    rl.close();

    const password = await promptHiddenPassword(
      "Administrator Password (min 12 chars, hidden): ",
    );
    const confirmPassword = await promptHiddenPassword(
      "Confirm Password (hidden): ",
    );

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const result = await provisionInitialSuperAdmin({ name, email, password });
    console.log(
      `[Newsora] Initial SUPER_ADMIN created successfully (id: ${result.userId}, email: ${result.email}).`,
    );
  } finally {
    rl.close();
    await disconnectFromDatabase();
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(
      "[Newsora Admin Provisioning Failed]",
      err instanceof Error ? err.message : "Unknown error",
    );
    process.exitCode = 1;
  });
}
