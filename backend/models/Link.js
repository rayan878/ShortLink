const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema({

    originalUrl: {
        type: String,
        required: true
    },

    shortCode: {
        type: String,
        required: true,
        unique: true
    },

    customAlias: {
        type: String,
        default: null
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    expiryDate: {
        type: Date,
        default: null
    },

    totalClicks: {
        type: Number,
        default: 0
    },

    isBlocked: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

const Link = mongoose.model("Link", linkSchema);

module.exports = Link;