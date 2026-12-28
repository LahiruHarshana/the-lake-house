import "server-only";
import mongoose from "mongoose";
import { getServerEnv, isDatabaseConfigured } from "@/config/env";
import { sanitizeDatabaseMessage } from "@/lib/redact";

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalCache = globalThis as typeof globalThis & { __lhkMongoose?: Cache };
const cache: Cache = globalCache.__lhkMongoose ?? { conn: null, promise: null };
globalCache.__lhkMongoose = cache;

mongoose.set("strictQuery", true);

export class DatabaseConfigError extends Error {
  constructor() {
    super("MongoDB is not configured. Set MONGODB_URI before using database features.");
    this.name = "DatabaseConfigError";
  }
}

export async function connectToDatabase() {
  if (!isDatabaseConfigured()) {
    throw new DatabaseConfigError();
  }
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const env = getServerEnv();
    cache.promise = mongoose
      .connect(env.MONGODB_URI!, {
        dbName: env.MONGODB_DB_NAME,
        bufferCommands: false,
        serverSelectionTimeoutMS: 8_000,
      })
      .then((connection) => connection);
  }
  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    const message = error instanceof Error ? error.message : "MongoDB connection failed.";
    throw new Error(sanitizeDatabaseMessage(message));
  }
}

export async function databaseHealth() {
  if (!isDatabaseConfigured()) {
    return { status: "unconfigured" as const };
  }
  try {
    await connectToDatabase();
    const ready = mongoose.connection.readyState === 1;
    return { status: ready ? ("connected" as const) : ("connecting" as const) };
  } catch (error) {
    return {
      status: "error" as const,
      message: error instanceof Error ? error.message : "MongoDB connection failed.",
    };
  }
}
