import { z } from "zod";
import { ROLES, type Role } from "@/server/permissions/matrix";

const passwordField = z.string().trim().min(12, "Use at least 12 characters.");
const staffRoles = ROLES.filter((role) => role !== "SUPER_ADMIN") as [Role, ...Role[]];

export const createStaffUserSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  name: z.string().trim().min(2).max(120),
  role: z.enum(staffRoles),
  password: passwordField,
});

export const updateStaffUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(ROLES).optional(),
  disabled: z.boolean().optional(),
});

export const adminResetPasswordSchema = z.object({
  password: passwordField,
});

export const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordField,
});

export const updateAccountSchema = z.object({
  name: z.string().trim().min(2).max(120),
});