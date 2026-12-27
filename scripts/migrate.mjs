import { readdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import pg from "pg";

const dir = new URL("../db/migrations/", import.meta.url);

/** Applica, in ordine, le migrazioni non ancora eseguite: tutte o nessuna. */
export async function migrate(connectionString) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query("BEGIN");
    // Due avvii contemporanei non devono applicare la stessa migrazione. Il blocco vale solo per questa transazione:
    // uno di sessione, attraverso il pooler di Neon, può restare preso e fermare tutte le pubblicazioni successive.
    await client.query("SELECT pg_advisory_xact_lock(727276)");
    await client.query(
      "CREATE TABLE IF NOT EXISTS migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const done = new Set((await client.query("SELECT name FROM migrations")).rows.map((r) => r.name));
    const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
    const applied = files.filter((file) => !done.has(file));
    for (const file of applied) {
      await client.query(await readFile(new URL(file, dir), "utf8"));
      await client.query("INSERT INTO migrations (name) VALUES ($1)", [file]);
    }
    await client.query("COMMIT");
    return applied;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.DATABASE_URL) {
    console.error("Manca DATABASE_URL.");
    process.exit(1);
  }
  const applied = await migrate(process.env.DATABASE_URL);
  console.log(applied.length ? `Migrazioni applicate: ${applied.join(", ")}` : "Database già aggiornato.");
}
