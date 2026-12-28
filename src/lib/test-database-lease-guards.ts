import { IntegrationTestGuardError } from "@/lib/integration-test-db";
import {
  applicationDatabaseName,
  isAllowedTestDatabaseName,
} from "@/lib/test-database-registry";

export function assertAllowedTestDatabaseConnected(
  expectedDbName: string,
  actualDbName: string,
  applicationDbName = applicationDatabaseName(),
) {
  if (!isAllowedTestDatabaseName(expectedDbName)) {
    throw new IntegrationTestGuardError(`Expected test database must be allowlisted (got "${expectedDbName}").`);
  }
  if (actualDbName === applicationDbName) {
    throw new IntegrationTestGuardError(
      `Connected to application database "${actualDbName}". Aborting before any test writes.`,
    );
  }
  if (actualDbName !== expectedDbName) {
    throw new IntegrationTestGuardError(
      `Connected database "${actualDbName}" does not match expected "${expectedDbName}".`,
    );
  }
}