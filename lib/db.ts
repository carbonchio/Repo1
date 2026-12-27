import pg from "pg";

// Gli id sono bigint: restano piccoli, quindi li leggiamo come numeri.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);

const globalForPool = globalThis as unknown as { votePool?: pg.Pool };

export function getPool(): pg.Pool {
  if (!globalForPool.votePool) {
    if (!process.env.DATABASE_URL) throw new Error("Manca la variabile DATABASE_URL");
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    // Senza questo ascoltatore una connessione inattiva chiusa dal server ferma il processo.
    pool.on("error", (error) => console.error("Connessione Postgres persa", error));
    globalForPool.votePool = pool;
  }
  return globalForPool.votePool;
}

export async function transaction<T>(pool: pg.Pool, run: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  let broken: Error | undefined;
  try {
    await client.query("BEGIN");
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch((e: Error) => (broken = e));
    throw error;
  } finally {
    client.release(broken);
  }
}
