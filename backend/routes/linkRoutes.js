const express = require("express");
const router = express.Router();

const Link = require("../models/Link");
const Click = require("../models/Click");
const auth = require("../middleware/auth");
const crypto = require("crypto");


// CREATE SHORT URL
router.post("/shorten", auth, async (req, res) => {

    try {

        const { originalUrl, customAlias, expiryDate } = req.body;

        // Check URL
        if (!originalUrl) {
            return res.status(400).json({
                message: "Please enter a URL"
            });
        }

        // Validate URL
        let url;

        try {
            url = new URL(originalUrl);
        } catch (error) {
            return res.status(400).json({
                message: "Invalid URL"
            });
        }

        if (!["http:", "https:"].includes(url.protocol)) {
            return res.status(400).json({
                message: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        // Validate expiry date
        let expiry = null;

        if (expiryDate) {

            expiry = new Date(expiryDate);

            if (isNaN(expiry.getTime()) || expiry <= new Date()) {
                return res.status(400).json({
                    message: "Expiry date must be in the future"
                });
            }

        }

        let shortCode;

        // Custom alias
        if (customAlias) {

            const alias = customAlias.trim();

            if (!/^[a-zA-Z0-9_-]{3,20}$/.test(alias)) {
                return res.status(400).json({
                    message: "Alias must be 3-20 characters"
                });
            }

            const existingLink = await Link.findOne({
                shortCode: alias
            });

            if (existingLink) {
                return res.status(400).json({
                    message: "Custom alias already exists"
                });
            }

            shortCode = alias;

        } else {

            // Generate unique short code
            let isUnique = false;

            while (!isUnique) {

                shortCode = crypto.randomBytes(4).toString("hex");

                const existingLink = await Link.findOne({
                    shortCode
                });

                if (!existingLink) {
                    isUnique = true;
                }

            }

        }

        // Save link in database
        const newLink = await Link.create({

            originalUrl: url.toString(),
            shortCode,
            customAlias: customAlias ? shortCode : null,
            user: req.user.id,
            expiryDate: expiry

        });

        res.status(201).json({

            message: "Short URL created successfully",

            originalUrl: newLink.originalUrl,

            shortUrl: `https://shortlink-backend-1bog.onrender.com/${newLink.shortCode}`,

            shortCode: newLink.shortCode,

            expiryDate: newLink.expiryDate

        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to create short URL",
            error: error.message
        });

    }

});

// GET USER LINKS
router.get("/my-links", auth, async (req, res) => {

    try {

        const links = await Link.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.json(links);

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch links"
        });

    }

});
// DELETE USER LINK
router.delete("/:id", auth, async (req, res) => {

    try {

        const link = await Link.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!link) {
            return res.status(404).json({
                message: "Link not found"
            });
        }

        await Link.findByIdAndDelete(link._id);

        res.json({
            message: "Link deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to delete link"
        });

    }

});
// GET ANALYTICS FOR LOGGED-IN USER
router.get("/analytics", auth, async (req, res) => {
  try {
    // Find all links created by this user
    const links = await Link.find({ user: req.user.id });

    const linkIds = links.map((link) => link._id);

    // Total clicks
    const totalClicks = await Click.countDocuments({
      link: { $in: linkIds }
    });

    // Clicks by device
    const deviceStats = await Click.aggregate([
      {
        $match: {
          link: { $in: linkIds }
        }
      },
      {
        $group: {
          _id: "$deviceType",
          count: { $sum: 1 }
        }
      }
    ]);

    // Clicks by browser
    const browserStats = await Click.aggregate([
      {
        $match: {
          link: { $in: linkIds }
        }
      },
      {
        $group: {
          _id: "$browser",
          count: { $sum: 1 }
        }
      }
    ]);

    // Clicks by day
    const dailyStats = await Click.aggregate([
      {
        $match: {
          link: { $in: linkIds }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$clickedAt"
            }
          },
          clicks: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      totalClicks,
      deviceStats,
      browserStats,
      dailyStats
    });

  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({
      message: "Unable to fetch analytics"
    });
  }
});

module.exports = router;