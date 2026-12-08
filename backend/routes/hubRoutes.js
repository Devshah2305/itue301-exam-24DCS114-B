
const express = require("express");
const router = express.Router();

const {
  getHubs,
  updateHub
} = require("../controllers/hubController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

// Public endpoint
router.get("/", getHubs);

// Only agents and admins can update hubs
router.patch(
  "/:id",
  authGuard,
  authorize("agent", "admin"),
  updateHub
);

module.exports = router;
