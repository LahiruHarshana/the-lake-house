import "server-only";
import { isAuthConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { verifyPassword } from "@/server/auth/password";
import {
  clearSessionCookie,
  createSessionToken,
  hashSessionToken,
  readSessionToken,
  SESSION_TTL_SECONDS,
  setSessionCookie,
} from "@/server/auth/session";
import {
  createSessionRecord,
  findActiveSession,
  findUserByEmail,
  recordFailedLogin,
  recordSuccessfulLogin,
  revokeSession,
  writeAudit,
} from "@/server/repositories/auth-repository";
import { hasPermission, isRole, type Permission } from "@/server/permissions/matrix";
import type { SessionUser } from "@/types/session";
import { UserModel } from "@/server/models";

const MAX_FAILURES = 8;
const LOCK_MS = 15 * 60 * 1000;

export class AuthConfigError extends Error {
  constructor() {
    super("Admin authentication is not configured. Set MONGODB_URI and AUTH_SECRET.");
    this.name = "AuthConfigError";
  }
}

export class AuthError extends Error {
  constructor(message = "Email or password is incorrect.") {
    super(message);
    this.name = "AuthError";
  }
}

export async function loginWithPassword(input: {
  email: string;
  password: string;
  userAgent: string;
  ip: string;
}) {
  if (!isAuthConfigured()) throw new AuthConfigError();
  await connectToDatabase();
  const user = await findUserByEmail(input.email);
  if (!user || user.disabled || !isRole(user.role)) {
    await writeAudit({
      action: "auth.login_failed",
      entityType: "user",
      metadata: { email: input.email.toLowerCase() },
      ip: input.ip,
    });
    throw new AuthError();
  }
  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    throw new AuthError("This account is temporarily locked. Try again later.");
  }
  const passwordHash = user.passwordHash;
  if (!passwordHash) throw new AuthError();
  const valid = await verifyPassword(passwordHash, input.password);
  if (!valid) {
    const count = (user.failedLoginCount ?? 0) + 1;
    const lockUntil = count >= MAX_FAILURES ? new Date(Date.now() + LOCK_MS) : null;
    await recordFailedLogin(String(user._id), lockUntil, lockUntil ? 0 : count);
    await writeAudit({
      actorId: String(user._id),
      action: "auth.login_failed",
      entityType: "user",
      entityId: String(user._id),
      ip: input.ip,
    });
    throw new AuthError();
  }
  const token = createSessionToken();
  await createSessionRecord({
    userId: String(user._id),
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
    userAgent: input.userAgent.slice(0, 300),
  });
  await recordSuccessfulLogin(String(user._id));
  await setSessionCookie(token);
  await writeAudit({
    actorId: String(user._id),
    action: "auth.login",
    entityType: "user",
    entityId: String(user._id),
    ip: input.ip,
  });
  return toSessionUser(user);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!isAuthConfigured()) return null;
  const token = await readSessionToken();
  if (!token) return null;
  try {
    await connectToDatabase();
    const session = await findActiveSession(hashSessionToken(token));
    if (!session) return null;
    const user = await UserModel.findById(session.userId);
    if (!user || user.disabled || !isRole(user.role)) return null;
    return toSessionUser(user);
  } catch {
    return null;
  }
}

export async function logoutCurrentUser(ip = "") {
  const token = await readSessionToken();
  if (token && isAuthConfigured()) {
    try {
      await connectToDatabase();
      const tokenHash = hashSessionToken(token);
      const session = await findActiveSession(tokenHash);
      await revokeSession(tokenHash);
      if (session) {
        await writeAudit({
          actorId: String(session.userId),
          action: "auth.logout",
          entityType: "session",
          ip,
        });
      }
    } catch {
      // Cookie clearance still proceeds when the database is unavailable.
    }
  }
  await clearSessionCookie();
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Sign in to continue.");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!hasPermission(user.role, permission)) {
    throw new AuthError("You do not have access to this action.");
  }
  return user;
}

export async function requirePermissions(...permissions: Permission[]) {
  const user = await requireUser();
  if (!permissions.every((permission) => hasPermission(user.role, permission))) {
    throw new AuthError("You do not have access to this action.");
  }
  return user;
}

function toSessionUser(user: { _id: unknown; email: string; name: string; role: string }): SessionUser {
  if (!isRole(user.role)) throw new AuthError();
  return { id: String(user._id), email: user.email, name: user.name, role: user.role };
}
