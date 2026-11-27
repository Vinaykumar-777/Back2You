const express = require("express");
const router = express.Router();

const {
    createClaim,
    getMyClaims,
    getAllClaims,
    reviewClaim
} = require("../controllers/claimController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Student submits a claim
router.post("/", protect, createClaim);

// Student views their own claims
router.get("/my", protect, getMyClaims);

// Admin views all claims
router.get("/", protect, adminOnly, getAllClaims);

// Admin approves or rejects a claim
router.patch("/:id/review", protect, adminOnly, reviewClaim);

module.exports = router;