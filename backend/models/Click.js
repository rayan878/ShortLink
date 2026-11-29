const mongoose = require("mongoose");

const clickSchema = new mongoose.Schema({

    link: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Link",
        required: true
    },

    clickedAt: {
        type: Date,
        default: Date.now
    },

    deviceType: {
        type: String,
        enum: ["Mobile", "Desktop", "Tablet", "Other"],
        default: "Other"
    },

    browser: {
        type: String,
        default: "Unknown"
    }

});

const Click = mongoose.model("Click", clickSchema);

module.exports = Click;