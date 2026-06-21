const path = require("node:path");
require("dotenv").config();

const express = require("express");
const { body, matchedData, validationResult } = require("express-validator");
const db = require("./db/queries");

const app = express();

const assetsPath = path.join(__dirname, "public");
app.use(express.static(assetsPath));
app.use(express.urlencoded({ extended: true }));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

const messageValidation = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 255 })
    .withMessage("Name must be 255 characters or less."),
  body("text")
    .trim()
    .notEmpty()
    .withMessage("Message is required.")
    .isLength({ max: 255 })
    .withMessage("Message must be 255 characters or less."),
];

app.get("/", async (req, res) => {
  const messages = await db.getMessages();
  res.render("index", { messages: messages });
});

app.get("/new", (req, res) => {
  res.render("form", {
    errors: [],
    values: {
      username: "",
      text: "",
    },
  });
});

app.post("/new", messageValidation, async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("form", {
      errors: errors.array(),
      values: {
        username: req.body.username,
        text: req.body.text,
      },
    });
  }

  const message = matchedData(req);

  await db.createMessage({
    text: message.text,
    username: message.username,
  });
  res.redirect("/");
});

app.get("/details/:id", async (req, res) => {
  const message = await db.getMessage(req.params.id);

  if (!message) {
    return res.status(404).send("Message not found");
  }

  res.render("details", { message });
});

app.listen(3000);
