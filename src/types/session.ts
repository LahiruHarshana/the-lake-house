import type { Role } from "@/server/permissions/matrix";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};
