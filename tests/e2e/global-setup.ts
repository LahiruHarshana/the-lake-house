import { provisionE2eEnvironment } from "./provision-environment";

export default async function globalSetup() {
  if (!process.env.MONGODB_URI?.trim()) {
    console.warn("Skipping E2E database provisioning: MONGODB_URI is not configured.");
    return;
  }
  try {
    await provisionE2eEnvironment();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "E2E global setup failed.");
    throw error;
  }
}