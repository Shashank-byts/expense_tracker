import { Client } from "pg";
import { config } from "../lib";
import { MIGRATE_DOWN_QUERIES } from "./queries";

async function migrateDown() {
  const client = new Client({
    connectionString: config.db.URL,
  });

  await client.connect();

  try {
    await client.query(`BEGIN`);

    for (const query of MIGRATE_DOWN_QUERIES) {
      await client.query(query);
    }

    await client.query(`COMMIT`);
    console.log("Tables successfully.");
  } catch (error) {
    await client.query(`ROLLBACK`);
    console.error("Failed to drop tables: ", error);
  } finally {
    await client.end();
    console.log("DB connection released.");
  }
}

migrateDown().catch(console.error);
