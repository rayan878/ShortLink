const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Link = require("../models/Link");

const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// GET ALL USERS
router.get("/users", auth, admin, async (req, res) => {
  try {
    const users = await User.find().select("-password -refreshToken");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch users" });
  }
});

// GET ALL LINKS
router.get("/links", auth, admin, async (req, res) => {
  try {
    const links = await Link.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(links);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch links" });
  }
});

// BLOCK OR UNBLOCK LINK
router.patch("/links/:id/block", auth, admin, async (req, res) => {
  try {
    const link = await Link.findById(req.params.id);

    if (!link) {
      return res.status(404).json({ message: "Link not found" });
    }

    link.isBlocked = !link.isBlocked;
    await link.save();

    res.json({
      message: link.isBlocked
        ? "Link blocked successfully"
        : "Link unblocked successfully",
      link
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to update link" });
  }
});

module.exports = router;