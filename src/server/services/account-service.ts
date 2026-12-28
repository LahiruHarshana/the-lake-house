import "server-only";

import { verifyPassword, hashPassword } from "@/server/auth/password";
import { connectToDatabase } from "@/server/db/mongoose";
import { SessionModel, UserModel } from "@/server/models";
import { findUserByEmail, revokeSession } from "@/server/repositories/auth-repository";
import { readSessionToken, hashSessionToken } from "@/server/auth/session";

export class AccountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AccountError";
  }
}

export async function getAccountProfile(userId: string) {
  await connectToDatabase();
  const user = await UserModel.findById(userId).lean();
  if (!user) return null;
  const sessions = await SessionModel.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    lastLoginAt: user.lastLoginAt ?? null,
    sessions: sessions.map((row) => ({
      id: String(row._id),
      userAgent: row.userAgent ?? "",
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
    })),
  };
}

export async function updateAccountName(userId: string, name: string) {
  await connectToDatabase();
  const user = await UserModel.findById(userId);
  if (!user) return null;
  user.name = name;
  await user.save();
  return { id: String(user._id), email: user.email, name: user.name, role: user.role };
}

export async function changeOwnPassword(userId: string, email: string, currentPassword: string, newPassword: string) {
  const user = await findUserByEmail(email);
  if (!user || String(user._id) !== userId) throw new AccountError("Account not found.");
  const valid = await verifyPassword(user.passwordHash, currentPassword);
  if (!valid) throw new AccountError("Current password is incorrect.");
  user.passwordHash = await hashPassword(newPassword);
  user.failedLoginCount = 0;
  user.lockUntil = null;
  await user.save();
  const currentToken = await readSessionToken();
  if (currentToken) {
    await revokeSession(hashSessionToken(currentToken));
  }
  return true;
}

export async function revokeOtherSessions(userId: string, keepCurrent: boolean) {
  const currentToken = keepCurrent ? await readSessionToken() : null;
  const currentHash = currentToken ? hashSessionToken(currentToken) : null;
  await connectToDatabase();
  const filter: Record<string, unknown> = { userId, revokedAt: null };
  if (currentHash) filter.tokenHash = { $ne: currentHash };
  await SessionModel.updateMany(filter, { revokedAt: new Date() });
  return true;
}