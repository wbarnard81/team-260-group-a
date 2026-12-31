const express = require("express");
const { body, param, matchedData } = require("express-validator");
const isURL = require("validator/lib/isURL");

const products = require("../models/products");
const validate = require("./validate");
const auth = require("./verifyToken");

const router = express.Router();

const MAX_ID = 2147483647;
const NOT_FOUND = { message: "Product not found." };

// Like https://example.com/muffins.jpg, or /samples/muffins.jpg on this site.
function isImageAddress(value) {
  return /^\/[\w-][\w./-]*$/.test(value) || isURL(value, { protocols: ["http", "https"], require_protocol: true });
}

const checkId = [
  param("id").isInt({ min: 1, max: MAX_ID }),
  validate
];

const checkProduct = [
  body("title", "The title must be 6 to 255 characters.")
    .isString().trim().isLength({ min: 6, max: 255 }),
  body("description", "The description must be 6 to 255 characters.")
    .isString().trim().isLength({ min: 6, max: 255 }),
  body("price", "The price must be a number of at least 0.01.")
    .isFloat({ min: 0.01, max: 99999999 }),
  body("imageUrl", "The image must be a full http or https address, or a path on this site.")
    .optional({ values: "falsy" })
    .isString()
    .isLength({ max: 1024 })
    .custom(isImageAddress),
  validate
];

// Only the checked fields, with an empty image saved as "no image".
function productFrom(req) {
  const { title, description, price, imageUrl } = matchedData(req, { locations: ["body"] });
  return { title, description, price, imageUrl: imageUrl || null };
}

router.get("/", async (req, res) => {
  res.json(await products.findAll());
});

router.get("/:id", checkId, async (req, res) => {
  const product = await products.findById(req.params.id);
  if (!product) return res.status(404).json(NOT_FOUND);
  res.json(product);
});

router.post("/", auth, checkProduct, async (req, res) => {
  res.json(await products.create(productFrom(req)));
});

router.put("/:id", auth, checkId, checkProduct, async (req, res) => {
  const found = await products.update(req.params.id, productFrom(req));
  if (!found) return res.status(404).json(NOT_FOUND);
  res.json({ message: "Product has been updated." });
});

router.delete("/:id", auth, checkId, async (req, res) => {
  const found = await products.remove(req.params.id);
  if (!found) return res.status(404).json(NOT_FOUND);
  res.json({ message: "Product has been deleted." });
});

module.exports = router;
