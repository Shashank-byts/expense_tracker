import { Client } from "pg";
import { config } from "../lib";
import { MIGRATE_UP_QUERIES } from "./queries";

async function migrateUp() {
  const client = new Client({
    connectionString: config.db.URL,
  });

  await client.connect();

  try {
    await client.query(`BEGIN`);

    for (const query of MIGRATE_UP_QUERIES) {
      await client.query(query);
    }

    await client.query(`COMMIT`);
    console.log("Migration completed successfully.");
  } catch (error) {
    await client.query(`ROLLBACK`);
    console.error("MIgration failed: ", error);
  } finally {
    await client.end();
    console.log("DB connection released.");
  }
}

migrateUp().catch(console.error);
