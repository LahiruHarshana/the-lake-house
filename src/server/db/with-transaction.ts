import "server-only";

import mongoose from "mongoose";
import { connectToDatabase } from "@/server/db/mongoose";

export class InventoryConflictError extends Error {
  constructor(message = "Selected room-nights are no longer available.") {
    super(message);
    this.name = "InventoryConflictError";
  }
}

export async function withMongoTransaction<T>(
  handler: (session: mongoose.ClientSession) => Promise<T>,
  maxAttempts = 3,
): Promise<T> {
  await connectToDatabase();
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const session = await mongoose.startSession();
    try {
      let result!: T;
      await session.withTransaction(async () => {
        result = await handler(session);
      });
      await session.endSession();
      return result;
    } catch (error) {
      lastError = error;
      await session.endSession();
      if (error instanceof InventoryConflictError) throw error;
      const code = (error as { code?: number }).code;
      if (code === 11000) {
        throw new InventoryConflictError();
      }
      if (attempt + 1 >= maxAttempts) throw error;
    }
  }
  throw lastError;
}