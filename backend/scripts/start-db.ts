import EmbeddedPostgres from 'embedded-postgres';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../backend/.data/postgres');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const startEmbeddedPostgres = async (port: number = 5432) => {
  const pg = new EmbeddedPostgres({
    port,
    databaseDir: dataDir,
    user: 'postgres',
    password: 'password',
    persistent: true,
  });

  const isAlreadyInitialised = fs.existsSync(path.join(dataDir, 'PG_VERSION'));
  if (!isAlreadyInitialised) {
    console.log(`[Database Engine] Initializing new persistent PostgreSQL cluster at ${dataDir}...`);
    await pg.initialise();
  } else {
    console.log(`[Database Engine] Found existing PostgreSQL cluster at ${dataDir}.`);
  }

  console.log(`[Database Engine] Starting PostgreSQL on port ${port}...`);
  await pg.start();
  console.log(`[Database Engine] PostgreSQL running on port ${port}`);

  try {
    await pg.createDatabase('kalakrit');
    console.log('[Database Engine] Database "kalakrit" verified/created.');
  } catch (err: unknown) {
    // Database may already exist on restart
    console.log('[Database Engine] Database ready.');
  }

  return pg;
};

// If run directly via CLI
if (process.argv[1] && process.argv[1].endsWith('start-db.ts')) {
  startEmbeddedPostgres()
    .then(() => {
      console.log('[Database Engine] Ready for connections.');
    })
    .catch((err) => {
      console.error('[Database Engine] Failed to start:', err);
      process.exit(1);
    });
}
