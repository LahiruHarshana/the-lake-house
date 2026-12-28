import "dotenv/config";
import mongoose from "mongoose";
import { hashPublicBookingToken } from "../src/lib/booking-token";
import { BookingModel } from "../src/server/models/hospitality";

async function main() {
  const apply = process.argv.includes("--apply");
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || "lake_house_koggala";

  if (!uri) {
    console.error("MONGODB_URI is required.");
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName });

  try {
    const candidates = await BookingModel.find({
      publicAccessToken: { $exists: true, $nin: [null, ""] },
    })
      .select("_id publicAccessToken publicAccessTokenHash")
      .lean();

    let migrated = 0;
    let alreadyHashed = 0;

    for (const row of candidates) {
      if (row.publicAccessTokenHash) {
        alreadyHashed += 1;
        if (apply) {
          await BookingModel.updateOne({ _id: row._id }, { $unset: { publicAccessToken: "" } });
        }
        continue;
      }

      const raw = typeof row.publicAccessToken === "string" ? row.publicAccessToken : "";
      if (!raw) continue;

      if (apply) {
        await BookingModel.updateOne(
          { _id: row._id },
          {
            $set: { publicAccessTokenHash: hashPublicBookingToken(raw) },
            $unset: { publicAccessToken: "" },
          },
        );
      }
      migrated += 1;
    }

    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        scanned: candidates.length,
        toMigrateOrMigrated: migrated,
        alreadyHashed,
      }),
    );
  } finally {
    await mongoose.disconnect();
  }
}

void main();
