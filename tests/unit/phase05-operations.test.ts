import { describe, expect, it } from "vitest";
import { changeOwnPasswordSchema, createStaffUserSchema } from "@/features/users/schema";
import { hasPermission } from "@/server/permissions/matrix";

describe("Phase 05 staff schemas", () => {
  it("requires 12+ character passwords for staff provisioning", () => {
    const result = createStaffUserSchema.safeParse({
      email: "staff@example.test",
      name: "Staff Member",
      role: "RESERVATION_STAFF",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("blocks super-admin creation via staff UI schema", () => {
    const result = createStaffUserSchema.safeParse({
      email: "root@example.test",
      name: "Root",
      role: "SUPER_ADMIN",
      password: "ValidPassword12",
    });
    expect(result.success).toBe(false);
  });

  it("requires current password for self-service password change", () => {
    const result = changeOwnPasswordSchema.safeParse({
      currentPassword: "",
      newPassword: "NewValidPassword12",
    });
    expect(result.success).toBe(false);
  });
});

describe("Phase 05 notification permissions", () => {
  it("allows reservation staff to read notifications but not manage staff", () => {
    expect(hasPermission("RESERVATION_STAFF", "notifications.read")).toBe(true);
    expect(hasPermission("RESERVATION_STAFF", "users.write")).toBe(false);
  });
});