const { Router } = require("express");
const { body, validationResult, matchedData } = require("express-validator");
const db = require("../db/queries");

const indexRouter = Router();

const validateMessage = [
  body("messageUser")
    .trim()
    .notEmpty()
    .withMessage("Author name is required.")
    .isLength({ max: 50 })
    .withMessage("Author name must be 50 characters or fewer."),
  body("messageText")
    .trim()
    .notEmpty()
    .withMessage("Message text is required.")
    .isLength({ max: 500 })
    .withMessage("Message must be 500 characters or fewer."),
];

// Home Route: list all messages
indexRouter.get("/", async (req, res) => {
  const messages = await db.getAllMessages();
  res.render("index", { title: "Mini Message Board", messages });
});

// Form route: show new message form
indexRouter.get("/new", (req, res) => {
  res.render("form", { title: "New Message" });
});

// Handle form submission
indexRouter.post("/new", validateMessage, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("form", {
      title: "New Message",
      errors: errors.array(),
    });
  }

  const { messageUser, messageText } = matchedData(req);
  await db.insertMessage(messageUser, messageText);
  res.redirect("/");
});

// Single message details route ("Open" link)
indexRouter.get("/message/:id", async (req, res) => {
  const messageId = Number(req.params.id);
  const message = await db.getMessageById(messageId);

  if (!message) {
    return res.status(404).send("Message not found");
  }

  res.render("message", { title: "Message Details", message });
});

module.exports = indexRouter;