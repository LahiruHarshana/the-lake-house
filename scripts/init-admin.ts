import mongoose from "mongoose";
import { hashPassword } from "../src/server/auth/password";
import { UserModel } from "../src/server/models";
import { loadProjectEnvFiles } from "../tests/load-project-env";

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

async function main() {
  loadProjectEnvFiles();
  const uri = required("MONGODB_URI");
  const dbName = process.env.MONGODB_DB_NAME?.trim() || "lake_house_koggala";
  const email = required("INITIAL_ADMIN_EMAIL").toLowerCase();
  const password = required("INITIAL_ADMIN_PASSWORD");
  const secret = required("AUTH_SECRET");
  if (secret.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
  if (password.length < 12) throw new Error("INITIAL_ADMIN_PASSWORD must be at least 12 characters.");
  if (/prod/i.test(dbName) && process.env.ALLOW_PRODUCTION_ADMIN_INIT !== "true") {
    throw new Error("Refusing to initialise an admin user against a production-like database name.");
  }
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 8_000 });
  const existing = await UserModel.findOne({ email });
  if (existing && process.env.RESET_ADMIN_PASSWORD !== "true") {
    console.info(`Super admin ${email} already exists. No password change was made.`);
    await mongoose.disconnect();
    return;
  }
  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = "SUPER_ADMIN";
    existing.disabled = false;
    existing.failedLoginCount = 0;
    existing.lockUntil = null;
    await existing.save();
    console.info(`Password updated for ${email}.`);
  } else {
    await UserModel.create({
      email,
      passwordHash,
      name: "Super Admin",
      role: "SUPER_ADMIN",
      disabled: false,
    });
    console.info(`Super admin ${email} created.`);
  }
  await mongoose.disconnect();
}

main().catch(async (error: unknown) => {
  const message = error instanceof Error ? error.message : "Admin initialisation failed.";
  console.error(message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "mongodb://[redacted]"));
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
