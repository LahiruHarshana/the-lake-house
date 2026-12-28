/** Guards so E2E/test-only behavior cannot activate in production. */

export function isE2eEmailMockEnabled() {
  if (process.env.NODE_ENV === "production") return false;
  return process.env.LHK_E2E_MOCK_EMAIL === "true" && process.env.LHK_E2E_RUN === "true";
}