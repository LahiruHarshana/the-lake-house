import "server-only";
import { AuditLogModel, SessionModel, UserModel } from "@/server/models";

export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email: email.toLowerCase() }).select("+passwordHash");
}

export async function createSessionRecord(input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent: string;
}) {
  return SessionModel.create(input);
}

export async function findActiveSession(tokenHash: string) {
  return SessionModel.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
}

export async function revokeSession(tokenHash: string) {
  await SessionModel.updateOne({ tokenHash }, { revokedAt: new Date() });
}

export async function writeAudit(input: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}) {
  await AuditLogModel.create({
    actorId: input.actorId ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? "",
    metadata: input.metadata ?? {},
    ip: input.ip ?? "",
  });
}

export async function recordFailedLogin(userId: string, lockUntil: Date | null, count: number) {
  await UserModel.updateOne({ _id: userId }, { failedLoginCount: count, lockUntil });
}

export async function recordSuccessfulLogin(userId: string) {
  await UserModel.updateOne(
    { _id: userId },
    { failedLoginCount: 0, lockUntil: null, lastLoginAt: new Date() },
  );
}
