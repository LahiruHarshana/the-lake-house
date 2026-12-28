import "server-only";

import { permissionsFor, type Role } from "@/server/permissions/matrix";
import { hashPassword } from "@/server/auth/password";
import { connectToDatabase } from "@/server/db/mongoose";
import { SessionModel, UserModel } from "@/server/models";
import type { createStaffUserSchema, updateStaffUserSchema } from "@/features/users/schema";
import type { z } from "zod";

type CreateInput = z.infer<typeof createStaffUserSchema>;
type UpdateInput = z.infer<typeof updateStaffUserSchema>;

export class StaffAdminError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StaffAdminError";
  }
}

function serializeUser(user: {
  _id: unknown;
  email: string;
  name: string;
  role: string;
  disabled: boolean;
  lastLoginAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  const role = user.role as Role;
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    disabled: user.disabled,
    lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    permissions: permissionsFor(role),
  };
}

async function activeSuperAdminCount(excludeId?: string) {
  const filter: Record<string, unknown> = { role: "SUPER_ADMIN", disabled: false };
  if (excludeId) filter._id = { $ne: excludeId };
  return UserModel.countDocuments(filter);
}

function assertActorMayManageTarget(actorRole: Role, targetRole: Role, actorId: string, targetId: string) {
  if (actorRole !== "SUPER_ADMIN") {
    throw new StaffAdminError("Only a super administrator can manage staff accounts.");
  }
  if (actorId === targetId) {
    throw new StaffAdminError("Use account settings to update your own profile.");
  }
  if (targetRole === "SUPER_ADMIN" && actorRole !== "SUPER_ADMIN") {
    throw new StaffAdminError("Super administrator accounts cannot be modified by this role.");
  }
}

export async function listStaffUsers(query: { search?: string; page: number; limit: number }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.search?.trim()) {
    const term = query.search.trim();
    filter.$or = [
      { email: { $regex: term, $options: "i" } },
      { name: { $regex: term, $options: "i" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    UserModel.countDocuments(filter),
  ]);
  return { items: items.map(serializeUser), total, page: query.page, limit: query.limit };
}

export async function getStaffUser(id: string) {
  await connectToDatabase();
  const user = await UserModel.findById(id).lean();
  if (!user) return null;
  return serializeUser(user);
}

export async function createStaffUser(actorRole: Role, input: CreateInput) {
  if (actorRole !== "SUPER_ADMIN") throw new StaffAdminError("Only a super administrator can create staff accounts.");
  await connectToDatabase();
  const existing = await UserModel.findOne({ email: input.email });
  if (existing) throw new StaffAdminError("A user with this email already exists.");
  const passwordHash = await hashPassword(input.password);
  const created = await UserModel.create({
    email: input.email,
    name: input.name,
    role: input.role,
    passwordHash,
    disabled: false,
  });
  return serializeUser(created.toObject());
}

export async function updateStaffUser(
  actor: { id: string; role: Role },
  targetId: string,
  input: UpdateInput,
) {
  await connectToDatabase();
  const target = await UserModel.findById(targetId);
  if (!target) return null;
  assertActorMayManageTarget(actor.role, target.role as Role, actor.id, targetId);

  if (input.role && input.role !== target.role) {
    if (target.role === "SUPER_ADMIN") {
      const others = await activeSuperAdminCount(targetId);
      if (others === 0) throw new StaffAdminError("Cannot change the role of the last active super administrator.");
    }
    if (input.role === "SUPER_ADMIN") {
      throw new StaffAdminError("Promoting users to super administrator is not supported from the desk.");
    }
    target.role = input.role;
  }
  if (input.disabled !== undefined) {
    if (input.disabled && target.role === "SUPER_ADMIN") {
      const others = await activeSuperAdminCount(targetId);
      if (others === 0) throw new StaffAdminError("Cannot disable the last active super administrator.");
    }
    target.disabled = input.disabled;
    if (input.disabled) await SessionModel.updateMany({ userId: target._id, revokedAt: null }, { revokedAt: new Date() });
  }
  if (input.name !== undefined) target.name = input.name;
  await target.save();
  return serializeUser(target.toObject());
}

export async function resetStaffPassword(actor: { id: string; role: Role }, targetId: string, password: string) {
  await connectToDatabase();
  const target = await UserModel.findById(targetId).select("+passwordHash");
  if (!target) return null;
  assertActorMayManageTarget(actor.role, target.role as Role, actor.id, targetId);
  target.passwordHash = await hashPassword(password);
  target.failedLoginCount = 0;
  target.lockUntil = null;
  await target.save();
  await SessionModel.updateMany({ userId: target._id, revokedAt: null }, { revokedAt: new Date() });
  return serializeUser(target.toObject());
}