// Runs the real app against a real Postgres. It empties the database, so it
// only ever uses TEST_DATABASE_URL.
const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");

if (!process.env.TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL is not set");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.TOKEN_SECRET = "test-secret";

const jwt = require("jsonwebtoken");
const app = require("../app");
const { pool, createTables } = require("../db");

let server;
let base;
let samples;

const token = jwt.sign({ id: 1 }, process.env.TOKEN_SECRET, { expiresIn: "1h" });

async function call(method, path, body, headers = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body)
  });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* plain text */ }
  return { status: res.status, data, text };
}

const muffins = {
  title: "24 Baked Muffins",
  description: "Fresh this morning",
  price: "49.99",
  imageUrl: "https://example.com/muffins.jpg"
};
const person = { name: "Test Person", email: "Test@Example.com", password: "correct-horse" };

// The same call by somebody who is logged in.
const callAs = (method, path, body) => call(method, path, body, { "auth-token": token });

before(async () => {
  await pool.query("DROP TABLE IF EXISTS users, products");
  await Promise.all([createTables(), createTables(), createTables()]);
  samples = (await pool.query("SELECT title FROM products")).rows;
  await new Promise((resolve) => { server = app.listen(0, "127.0.0.1", resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(() => pool.query("TRUNCATE users, products RESTART IDENTITY"));
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test("health check", async () => {
  assert.deepEqual((({ status, text }) => ({ status, text }))(await call("GET", "/health")), { status: 200, text: "ok" });
});

test("a new shop gets the sample products, once", async () => {
  // Three copies of the app created the tables at the same moment.
  assert.equal(samples.length, 3);
  // The table is empty now, as if somebody deleted them all.
  await createTables();
  assert.deepEqual((await call("GET", "/api/products")).data, []);
});

test("the shop's name comes from SHOP_NAME, with a default", async () => {
  const before = process.env.SHOP_NAME;
  const name = async () => (await call("GET", "/api/shop")).data.name;
  try {
    delete process.env.SHOP_NAME;
    assert.equal(await name(), "Name Not Set");
    process.env.SHOP_NAME = "  ";
    assert.equal(await name(), "Name Not Set");
    process.env.SHOP_NAME = "Ouma's <b>Bakery</b> & Café";
    assert.equal(await name(), "Ouma's <b>Bakery</b> & Café");
  } finally {
    if (before === undefined) delete process.env.SHOP_NAME;
    else process.env.SHOP_NAME = before;
  }
});

test("an unknown API address is a 404, not a page", async () => {
  const missing = await call("GET", "/api/nope");
  assert.equal(missing.status, 404);
  assert.equal(missing.data.message, "Not found.");
});

test("creating the tables again keeps the data", async () => {
  await callAs("POST", "/api/products", muffins);
  await createTables();
  assert.equal((await call("GET", "/api/products")).data.length, 1);
});

test("products: add, read, change, delete", async () => {
  const added = await callAs("POST", "/api/products", muffins);
  assert.equal(added.status, 200);
  assert.equal(added.data.price, 49.99);
  const path = `/api/products/${added.data.id}`;

  const changed = await callAs("PUT", path, { ...muffins, price: 19.5, imageUrl: "" });
  assert.equal(changed.status, 200);
  const read = (await call("GET", path)).data;
  assert.equal(read.price, 19.5);
  assert.equal(read.imageUrl, null);
  assert.equal(read.title, muffins.title);

  assert.equal((await callAs("DELETE", path)).status, 200);
  assert.equal((await call("GET", path)).status, 404);
  assert.deepEqual((await call("GET", "/api/products")).data, []);
});

test("products: a picture on this site is allowed", async () => {
  const added = await callAs("POST", "/api/products", { ...muffins, imageUrl: "/samples/muffins.jpg" });
  assert.equal(added.status, 200);
  assert.equal(added.data.imageUrl, "/samples/muffins.jpg");
});

test("products: missing ones are 404, impossible ids are 400", async () => {
  for (const [method, body] of [["GET"], ["PUT", muffins], ["DELETE"]]) {
    assert.equal((await callAs(method, "/api/products/999", body)).status, 404, method);
    for (const id of ["abc", "0", "99999999999"]) {
      assert.equal((await callAs(method, `/api/products/${id}`, body)).status, 400, `${method} ${id}`);
    }
  }
});

test("products: bad input is refused and changes nothing", async () => {
  const { id } = (await callAs("POST", "/api/products", muffins)).data;
  const bad = [
    { title: "short" }, { title: ["an array", "of titles"] }, { description: "" }, { price: "free" },
    { price: 0 }, { price: 0.001 }, { price: 1e12 }, { imageUrl: "javascript:alert(1)" },
    { imageUrl: "//evil.example/x.jpg" }, { imageUrl: "muffins.jpg" }
  ];
  for (const change of bad) {
    const body = { ...muffins, ...change };
    assert.equal((await callAs("POST", "/api/products", body)).status, 400, JSON.stringify(change));
    assert.equal((await callAs("PUT", `/api/products/${id}`, body)).status, 400, JSON.stringify(change));
  }
  assert.equal((await callAs("POST", "/api/products")).status, 400);
  assert.equal((await callAs("POST", "/api/products", "{not json")).status, 400);
  const all = (await call("GET", "/api/products")).data;
  assert.equal(all.length, 1);
  assert.equal(all[0].title, muffins.title);
});

test("products: anyone can look, only a logged-in person can change", async () => {
  const { id } = (await callAs("POST", "/api/products", muffins)).data;
  const path = `/api/products/${id}`;
  const forged = jwt.sign({ id: 1 }, "another-secret");
  const expired = jwt.sign({ id: 1 }, process.env.TOKEN_SECRET, { expiresIn: -1 });
  const unsigned = jwt.sign({ id: 1 }, "", { algorithm: "none" });

  for (const bad of [undefined, "", "nonsense", forged, expired, unsigned]) {
    const headers = bad === undefined ? {} : { "auth-token": bad };
    assert.equal((await call("POST", "/api/products", muffins, headers)).status, 401, bad);
    assert.equal((await call("PUT", path, { ...muffins, title: "Changed title" }, headers)).status, 401, bad);
    assert.equal((await call("DELETE", path, undefined, headers)).status, 401, bad);
  }
  assert.equal((await call("GET", path)).data.title, muffins.title);
  assert.equal((await call("GET", "/api/products")).data.length, 1);
});

test("SQL in a field is stored as text", async () => {
  const title = "'); DROP TABLE products; --";
  await callAs("POST", "/api/products", { ...muffins, title });
  assert.equal((await call("GET", "/api/products")).data[0].title, title);
});

test("register, log in, and use the token", async () => {
  assert.equal((await call("POST", "/api/users/register", person)).status, 200);
  const { rows } = await pool.query("SELECT email, password, is_admin FROM users");
  assert.equal(rows[0].email, "test@example.com");
  assert.match(rows[0].password, /^\$2/);
  assert.equal(rows[0].is_admin, false);

  const login = await call("POST", "/api/users/login", { email: "test@example.com", password: person.password });
  assert.equal(login.status, 200);
  assert.equal((await call("GET", "/secret", undefined, { "auth-token": login.text })).status, 200);
  assert.equal((await call("GET", "/secret")).status, 401);
  assert.equal((await call("GET", "/secret", undefined, { "auth-token": "nonsense" })).status, 401);
});

test("nobody can register as an admin", async () => {
  await call("POST", "/api/users/register", { ...person, isAdmin: true, is_admin: true });
  assert.equal((await pool.query("SELECT is_admin FROM users")).rows[0].is_admin, false);
});

test("an email address registers once, even at the same moment", async () => {
  const results = await Promise.all([1, 2, 3].map(() => call("POST", "/api/users/register", person)));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400, 400]);
});

test("wrong logins look the same, and a refused password isn't sent back", async () => {
  await call("POST", "/api/users/register", person);
  const wrong = await call("POST", "/api/users/login", { ...person, password: "wrong-password" });
  const unknown = await call("POST", "/api/users/login", { ...person, email: "nobody@example.com" });
  assert.equal(wrong.status, 400);
  assert.deepEqual(wrong, unknown);

  const long = "x".repeat(73);
  const refused = await call("POST", "/api/users/register", { ...person, email: "b@example.com", password: long });
  assert.equal(refused.status, 400);
  assert.ok(!refused.text.includes(long));
});
