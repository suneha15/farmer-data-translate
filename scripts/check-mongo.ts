/** Verifies database connectivity using MONGODB_URI from .env. Run: npm run check:db */
import "dotenv/config";
import {
  connectMongo,
  disconnectMongo,
  isMongoConnected,
} from "../src/infrastructure/database/connection.js";

const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

try {
  await connectMongo(uri);
  if (!isMongoConnected()) {
    console.error("Connection reported not ready");
    process.exit(1);
  }
  console.log("MongoDB: connected successfully");
  console.log("Database name:", uri.split("/").pop()?.split("?")[0] ?? "(see URI)");
  await disconnectMongo();
  console.log("Disconnected (check complete).");
} catch (err) {
  console.error("MongoDB connection failed:");
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
