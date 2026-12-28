import { vi } from "vitest";
import { prepareIntegrationTestProcessEnv } from "@/lib/integration-test-db";
import { loadProjectEnvFiles } from "../load-project-env";

loadProjectEnvFiles();

vi.mock("server-only", () => ({}));

vi.mock("@/server/services/email-delivery", () => ({
  sendNotificationRecord: async (record: unknown) => record,
}));

prepareIntegrationTestProcessEnv();
