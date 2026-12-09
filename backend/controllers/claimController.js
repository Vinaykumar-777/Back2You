const Claim = require("../models/Claim");
const Item = require("../models/Item");
const User = require("../models/User");
const Notification = require("../models/Notification");

// SUBMIT A CLAIM
const createClaim = async(req, res) => {
    try {
        const { itemId, ownershipProof, additionalDescription } = req.body;

        if (!itemId || !ownershipProof) {
            return res.status(400).json({
                success: false,
                message: "Item ID and ownership proof are required."
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        if (item.type !== "found" || item.status !== "available") {
            return res.status(400).json({
                success: false,
                message: "This item cannot be claimed."
            });
        }

        if (item.reportedBy.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot claim an item you reported."
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimedBy: req.user.id,
            status: { $in: ["pending", "approved"] }
        });

        if (existingClaim) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted a claim for this item."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Student account not found."
            });
        }

        const claim = await Claim.create({
            item: itemId,
            claimedBy: req.user.id,
            studentName: user.name,
            studentId: user.studentId,
            studentEmail: user.email,
            ownershipProof,
            additionalDescription: additionalDescription || ""
        });

        res.status(201).json({
            success: true,
            message: "Claim submitted successfully!",
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to submit claim.",
            error: error.message
        });
    }
};


// GET CLAIMS SUBMITTED BY LOGGED-IN STUDENT
const getMyClaims = async(req, res) => {
    try {
        const claims = await Claim.find({
                claimedBy: req.user.id
            })
            .populate("item")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch your claims.",
            error: error.message
        });
    }
};


// GET ALL CLAIMS (ADMIN ONLY)
const getAllClaims = async(req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name studentId email")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch claims.",
            error: error.message
        });
    }
};


// APPROVE OR REJECT CLAIM (ADMIN ONLY)
const reviewClaim = async(req, res) => {
    try {
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected."
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim not found."
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This claim has already been reviewed."
            });
        }

        const item = await Item.findById(claim.item);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "The claimed item no longer exists."
            });
        }

        if (status === "approved") {
            if (item.status !== "available") {
                return res.status(409).json({
                    success: false,
                    message: "This item is no longer available."
                });
            }

            const anotherApprovedClaim = await Claim.findOne({
                item: claim.item,
                status: "approved",
                _id: { $ne: claim._id }
            });

            if (anotherApprovedClaim) {
                return res.status(409).json({
                    success: false,
                    message: "Another claim has already been approved for this item."
                });
            }

            item.status = "claimed";
            await item.save();
        }

        claim.status = status;
        claim.reviewedBy = req.user.id;
        claim.reviewedAt = new Date();

        await claim.save();

        // Reject other pending claims if this claim is approved
        if (status === "approved") {
            const otherPendingClaims = await Claim.find({
                item: claim.item,
                _id: { $ne: claim._id },
                status: "pending"
            });

            for (const otherClaim of otherPendingClaims) {
                otherClaim.status = "rejected";
                otherClaim.reviewedBy = req.user.id;
                otherClaim.reviewedAt = new Date();
                await otherClaim.save();

                await Notification.create({
                    recipient: otherClaim.claimedBy,
                    title: "Claim Rejected",
                    message: "Another student's claim for " + item.itemName + " was approved.",
                    type: "claim_rejected",
                    relatedItem: item._id
                });
            }
        }

        await Notification.create({
            recipient: claim.claimedBy,
            title: status === "approved" ? "Claim Approved!" : "Claim Rejected",
            message: status === "approved" ?
                "Good news! Your claim for " + item.itemName + " has been approved." :
                "Your claim for " + item.itemName + " has been rejected.",
            type: status === "approved" ? "claim_approved" : "claim_rejected",
            relatedItem: item._id
        });

        res.status(200).json({
            success: true,
            message: `Claim ${status} successfully!`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to review claim.",
            error: error.message
        });
    }
};


module.exports = {
    createClaim,
    getMyClaims,
    getAllClaims,
    reviewClaim
};