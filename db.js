const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title TEXT,
      done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM tasks');

  if (rows[0].count === 0) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query('INSERT INTO tasks (title, done) VALUES ($1, $2)', ['Task 1', false]);
      await client.query('INSERT INTO tasks (title, done) VALUES ($1, $2)', ['Task 2', true]);
      await client.query('INSERT INTO tasks (title, done) VALUES ($1, $2)', ['Task 3', false]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

async function getTasks() {
  const { rows } = await pool.query('SELECT * FROM tasks');
  return rows;
}

async function getTask(id) {
  if (!/^\d+$/.test(String(id))) {
    return null;
  }

  try {
    const { rows } = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return rows[0] || null;
  } catch (err) {
    if (err.code === '22P02' || err.code === '22003') {
      return null;
    }
    throw err;
  }
}

async function createTask(title) {
  const { rows } = await pool.query(
    'INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *',
    [title, false]
  );
  return rows[0];
}

async function updateTask(id, title, done) {
  const { rows } = await pool.query(
    'UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *',
    [title, Boolean(done), id]
  );
  return rows[0] || null;
}

async function deleteTask(id) {
  const { rows } = await pool.query(
    'DELETE FROM tasks WHERE id = $1 RETURNING *',
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  init,
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
