const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },

    claimedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    studentName: {
        type: String,
        required: true,
        trim: true
    },

    studentId: {
        type: String,
        required: true,
        trim: true
    },

    studentEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    ownershipProof: {
        type: String,
        required: true,
        trim: true
    },

    additionalDescription: {
        type: String,
        default: "",
        trim: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

const Claim = mongoose.model("Claim", claimSchema);

module.exports = Claim;