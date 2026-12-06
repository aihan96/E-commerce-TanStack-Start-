import { createMiddleware } from "@tanstack/react-start";
import { connectToDatabase } from "~/database/database";

export const databaseMiddleware = createMiddleware().server(async (ctx) => {
  const { next, serverFnMeta } = ctx;
  // used for debugging and tracing the race conditions
  console.log("🚀 ~ serverFnMeta:", serverFnMeta?.name);
  connectToDatabase();
  return next();
});
