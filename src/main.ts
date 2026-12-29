import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { sendPendingOrderAlerts } from "./order_alerts";
import { createSchema } from "./schema";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db);

  const alertCount = await sendPendingOrderAlerts(db);
  console.log(`Orders pending too long: ${alertCount}`);
}

main().catch((err) => {
  console.error(err);
  // Non-zero exit code so cron can detect the failure
  process.exitCode = 1;
});
