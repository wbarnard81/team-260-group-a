const path = require("node:path");
const express = require("express");

const { pool } = require("./db");
const auth = require("./routes/verifyToken");

// Where "npm run build" puts the front end.
const SITE = path.join(__dirname, "../client/dist");

const app = express();
app.disable("x-powered-by");

app.use(express.json());

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.send("ok");
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(503).send("database unavailable");
  }
});

app.get("/secret", auth, (req, res) => {
  res.send({ message: "You should not be able to see this." });
});

// What the front end needs to know about this shop.
app.get("/api/shop", (req, res) => {
  res.json({ name: process.env.SHOP_NAME?.trim() || "Name Not Set" });
});

app.use("/api/users", require("./routes/users"));
app.use("/api/products", require("./routes/products"));

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Not found." });
});

// Vite puts a hash in the names under /assets, so browsers may keep those.
app.use("/assets", express.static(path.join(SITE, "assets"), { immutable: true, maxAge: "1y" }));
app.use(express.static(SITE));

// Every other address is a page of the front end, which finds its own way
// from the path. A missing file (it has a dot in its name) is just missing.
app.get("/{*page}", (req, res, next) => {
  if (path.extname(req.path)) return res.status(404).send("Not found");
  res.sendFile("index.html", { root: SITE }, (error) => {
    if (error?.code === "ENOENT") return res.status(404).send('The front end isn\'t built. Run "npm run build" first.');
    if (error) next(error);
  });
});

// Express calls this when a request fails; it needs all four arguments.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? "Something went wrong." : "Invalid request." });
});

module.exports = app;
