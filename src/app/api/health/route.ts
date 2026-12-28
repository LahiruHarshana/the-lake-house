import { connection } from "next/server";
import { integrationSnapshot } from "@/config/env";
import { apiSuccess } from "@/lib/api";
import { databaseHealth } from "@/server/db/mongoose";

export async function GET() {
  await connection();
  const database = await databaseHealth();
  return apiSuccess({
    service: "lake-house-koggala",
    database: database.status,
    integrations: integrationSnapshot(),
  });
}
