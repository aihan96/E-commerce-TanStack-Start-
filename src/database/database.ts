import mongoose, { Mongoose } from "mongoose";

interface Global {
  __mongoose: Mongoose | null;
}

declare let global: Global;

// Check if we're in a Node.js environment
let cachedDbConnection =
  typeof global !== "undefined" ? global.__mongoose : null;

async function connect() {
  if (cachedDbConnection) return cachedDbConnection;

  try {
    if (process.env.NODE_ENV === "production" && !!process.env?.MONGODB_URL) {
      cachedDbConnection = await mongoose.connect(process.env.MONGODB_URL!);
      console.log("🚀 ~ connected to database prod env");
    } else if (process.env?.MONGODB_URL) {
      // 0 disconnected
      const state = mongoose.connection.readyState;

      // Already connected | Already connecting
      if (state === 1 || state === 2) return;

      // in development, need to store the db connection in a global variable
      // this is because the dev server purges the require cache on every request
      // and will cause multiple connections to be made
      if (!global.__mongoose && state === 0) {
        global.__mongoose = await mongoose.connect(process.env.MONGODB_URL!);
      }
      console.log("🚀 ~ connected to database");
      cachedDbConnection = global.__mongoose;
    }
    return cachedDbConnection;
  } catch (error) {
    console.log("🚀 ~ connect ~ error:", error);
  }
}

function connectToDatabase() {
  !cachedDbConnection && connect();
}

export { mongoose, connect, cachedDbConnection, connectToDatabase };
