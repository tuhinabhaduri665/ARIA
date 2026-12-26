// User store. Postgres when DATABASE_URL is set (required in production),
// otherwise a local JSON file for development.
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data/users.json');
let pool = null;
let ready = null;

if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.on('error', (e) => console.error('Database error:', e.message));
} else {
  console.warn('⚠️  DATABASE_URL not set: accounts are stored in a local file and will be lost on redeploy.');
}

const query = async (sql, params) => {
  ready ||= pool.query(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, username TEXT UNIQUE NOT NULL, data JSONB NOT NULL
  )`).catch((e) => { ready = null; throw e; });
  await ready;
  return pool.query(sql, params);
};

const readFile = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : []);
const writeFile = (users) => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
};

const findById = async (id) => {
  if (!pool) return readFile().find((u) => u.id === id) || null;
  return (await query('SELECT data FROM users WHERE id = $1', [id])).rows[0]?.data || null;
};

// Matches an email or a username
const findByLogin = async (login) => {
  const v = login.trim().toLowerCase();
  if (!pool) return readFile().find((u) => u.email === v || u.username === v) || null;
  return (await query('SELECT data FROM users WHERE email = $1 OR username = $1', [v])).rows[0]?.data || null;
};

// Returns false if the email or username is taken
const create = async (user) => {
  if (!pool) {
    const users = readFile();
    if (users.some((u) => u.email === user.email || u.username === user.username)) return false;
    writeFile([...users, user]);
    return true;
  }
  const r = await query(
    'INSERT INTO users (id, email, username, data) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
    [user.id, user.email, user.username, user]
  );
  return r.rowCount === 1;
};

const update = async (id, changes) => {
  if (!pool) {
    writeFile(readFile().map((u) => (u.id === id ? { ...u, ...changes } : u)));
    return;
  }
  await query('UPDATE users SET data = data || $2::jsonb WHERE id = $1', [id, JSON.stringify(changes)]);
};

// Atomically uses up a reset token, so one link cannot work twice
const consumeReset = async (resetHash, password) => {
  const now = Date.now();
  if (!pool) {
    const users = readFile();
    const u = users.find((x) => x.resetHash === resetHash && x.resetExpires > now);
    if (!u) return false;
    Object.assign(u, { password, resetHash: null, resetExpires: 0, tokenVersion: (u.tokenVersion || 0) + 1 });
    writeFile(users);
    return true;
  }
  const r = await query(
    `UPDATE users SET data = data || jsonb_build_object(
       'password', $2::text, 'resetHash', NULL, 'resetExpires', 0,
       'tokenVersion', COALESCE((data->>'tokenVersion')::int, 0) + 1)
     WHERE data->>'resetHash' = $1 AND (data->>'resetExpires')::bigint > $3`,
    [resetHash, password, now]
  );
  return r.rowCount === 1;
};

module.exports = { findById, findByLogin, create, update, consumeReset };
