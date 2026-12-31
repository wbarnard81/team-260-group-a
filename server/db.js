const { Pool } = require("pg");

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    is_admin BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;

// So a new shop isn't empty. The pictures are in client/public/samples.
const SAMPLES = `
  INSERT INTO products (title, description, price, image_url) VALUES
    ('24 Baked Muffins', 'A full tray, fresh from the oven.', 49.99, '/samples/muffins.jpg'),
    ('6 Iced Cupcakes', 'Blue icing and plenty of sprinkles.', 19.99, '/samples/cupcakes.jpg'),
    ('6 Baked Cookies', 'Crisp outside, soft in the middle.', 21.99, '/samples/cookies.jpg');
`;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000
});

// Without a listener, losing an idle connection would stop the whole app.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

// Creates the tables when the app starts, with the sample products only the
// first time, so deleted ones stay deleted. The lock keeps two copies that start
// at the same moment (a rolling deploy) from creating them at once.
async function createTables() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(260)");
    const { rows } = await client.query("SELECT to_regclass('products') IS NULL AS is_new");
    await client.query(SCHEMA);
    if (rows[0].is_new) await client.query(SAMPLES);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { pool, createTables };
