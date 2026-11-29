const Link = require("./models/Link");
const Click = require("./models/Click");
const UAParser = require("ua-parser-js");

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const linkRoutes = require("./routes/linkRoutes");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

const app = express();

// Middleware
const allowedOrigins = [
  "https://shortlink-backend-1bog.onrender.com",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/links", linkRoutes);
app.use("/api/admin", adminRoutes);

// REDIRECT SHORT URL
app.get("/:shortCode", async (req, res) => {

    try {

        const { shortCode } = req.params;

        // Find short link
        const link = await Link.findOne({
            shortCode: shortCode
        });

        // Check link exists
        if (!link) {
            return res.status(404).send("Short link not found");
        }

        // Check blocked link
        if (link.isBlocked) {
            return res.status(403).send("This link has been blocked");
        }

        // Check expiry
        if (link.expiryDate && link.expiryDate <= new Date()) {
            return res.status(410).send("This short link has expired");
        }

        // Get user agent
        const userAgent = req.headers["user-agent"] || "";

        const parser = new UAParser(userAgent);

        const device = parser.getDevice();
        const browserInfo = parser.getBrowser();

        // Detect device type
        let deviceType = "Other";

        if (device.type === "mobile") {
            deviceType = "Mobile";
        } else if (device.type === "tablet") {
            deviceType = "Tablet";
        } else if (!device.type) {
            deviceType = "Desktop";
        }

        // Save click details
        await Click.create({

            link: link._id,

            deviceType: deviceType,

            browser: browserInfo.name || "Unknown"

        });

        // Increase total clicks
        link.totalClicks += 1;

        await link.save();

        // Redirect to original URL
        res.redirect(link.originalUrl);

    } catch (error) {

        console.log(error);

        res.status(500).send("Server error");

    }

});

// Test route
app.get("/", (req, res) => {
    res.send("Welcome to ShortLink API");
});

// Start server
// Start server after connecting to MongoDB
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();