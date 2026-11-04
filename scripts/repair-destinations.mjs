import "dotenv/config";
import mongoose from "mongoose";
import { readFileSync } from "node:fs";

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("MONGODB_URI missing from .env");
  process.exit(1);
}

const destinations = JSON.parse(
  readFileSync(new URL("../data/destinations.json", import.meta.url), "utf8")
);

const client = await mongoose.connect(uri);

try {
  const collection = mongoose.connection.db.collection("destinations");

  let updated = 0;

  for (const destination of destinations) {
    const { name, ...fields } = destination;

    await collection.updateOne(
      { name },
      { $set: fields },
      { upsert: true }
    );

    updated++;
  }

  await collection.updateOne(
    { name: "Cancun" },
    {
      $set: {
        image: "mexico (1).jpg",
        priceFrom: 899
      }
    },
    { upsert: true }
  );

  console.log("Destination database repair completed.");
  console.log("Records processed:", updated + 1);
  console.log("Cancun image and price repaired.");
  console.log("Total destinations:", await collection.countDocuments());
} catch (error) {
  console.error("Repair failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
