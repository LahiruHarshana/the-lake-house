import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const RUNTIME_PATH = path.join(process.cwd(), "tests/e2e/.runtime-env");

export type E2eRuntime = {
  mongodbDbName: string;
  applicationDbName: string;
  email: string;
  password: string;
  roomTypeId: string;
  physicalRoomA: string;
  enquiryId: string;
  pageId: string;
};

export function loadE2eRuntime(): E2eRuntime | null {
  if (!existsSync(RUNTIME_PATH)) return null;
  const values: Record<string, string> = {};
  for (const line of readFileSync(RUNTIME_PATH, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    values[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }
  const email = values.E2E_ADMIN_EMAIL;
  const password = values.E2E_ADMIN_PASSWORD;
  if (!email || !password) return null;
  return {
    mongodbDbName: values.MONGODB_DB_NAME ?? "",
    applicationDbName: values.LHK_APPLICATION_DB_NAME ?? "",
    email,
    password,
    roomTypeId: values.E2E_ROOM_TYPE_ID ?? "",
    physicalRoomA: values.E2E_PHYSICAL_ROOM_A ?? "",
    enquiryId: values.E2E_ENQUIRY_ID ?? "",
    pageId: values.E2E_PAGE_ID ?? "",
  };
}

export function e2eReady() {
  return Boolean(loadE2eRuntime()?.email && loadE2eRuntime()?.password);
}