import express from 'express';
import pg from 'pg';

const app = express();
const port = process.env.PORT || 3001;
const dbUrl = process.env.DATABASE_URL;

const buildFromPgEnv = () => {
  const host = process.env.PGHOST;
  const user = process.env.PGUSER;
  const password = process.env.PGPASSWORD;
  const database = process.env.PGDATABASE;
  const port = process.env.PGPORT || '5432';
  if (!host || !user || !password || !database) return null;
  const encUser = encodeURIComponent(user);
  const encPass = encodeURIComponent(password);
  return `postgresql://${encUser}:${encPass}@${host}:${port}/${database}`;
};

const effectiveDbUrl = dbUrl || buildFromPgEnv();

const { Pool } = pg;
const pool = new Pool({
  connectionString: effectiveDbUrl,
  ssl: effectiveDbUrl && !effectiveDbUrl.includes('localhost') ? { rejectUnauthorized: false } : false
});

const parseDbUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parsed.port || '5432',
      database: parsed.pathname?.replace('/', '') || '',
      protocol: parsed.protocol
    };
  } catch {
    return null;
  }
};

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    dbUrlPresent: !!effectiveDbUrl,
    dbInfo: parseDbUrl(effectiveDbUrl),
    pgEnvPresent: {
      PGHOST: !!process.env.PGHOST,
      PGUSER: !!process.env.PGUSER,
      PGPASSWORD: !!process.env.PGPASSWORD,
      PGDATABASE: !!process.env.PGDATABASE,
      PGPORT: !!process.env.PGPORT
    }
  });
});

app.get('/db', async (req, res) => {
  if (!effectiveDbUrl) {
    return res.status(500).json({ ok: false, error: 'DATABASE_URL missing' });
  }
  try {
    const result = await pool.query('SELECT 1 AS ok');
    res.json({ ok: true, result: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(port, () => {
  console.log(`mini-db-test listening on ${port}`);
});
