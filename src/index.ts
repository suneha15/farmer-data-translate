import "dotenv/config";
import { createAppServices } from "./composition/create-services.js";
import { connectMongo } from "./infrastructure/database/connection.js";
import "./infrastructure/persistence/farmer.model.js";
import { createApp } from "./presentation/app.js";

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri?.trim()) {
    console.error("MONGODB_URI is required (see .env.example)");
    process.exit(1);
  }

  await connectMongo(uri);
  console.log("MongoDB connected");

  const services = createAppServices();
  const port = Number(process.env.PORT) || 3000;
  const app = createApp(services);

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
