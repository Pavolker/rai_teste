import express from 'express';
import pg from 'pg';

const app = express();
const port = process.env.PORT || 3001;
const dbUrl = process.env.DATABASE_URL;

const { Pool } = pg;
const pool = new Pool({
  connectionString: dbUrl,
  ssl: dbUrl && !dbUrl.includes('localhost') ? { rejectUnauthorized: false } : false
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
    dbUrlPresent: !!dbUrl,
    dbInfo: parseDbUrl(dbUrl)
  });
});

app.get('/db', async (req, res) => {
  if (!dbUrl) {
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
