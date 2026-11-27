const express = require("express");
const router = express.Router();

const profileController = require("../controllers/profileController");
const { protect } = require("../middleware/authMiddleware");

// Get student profile
router.get("/", protect, profileController.getProfile);

// Update student profile
router.put("/", protect, profileController.updateProfile);

// Change student password
router.patch(
    "/change-password",
    protect,
    profileController.changePassword
);

module.exports = router;