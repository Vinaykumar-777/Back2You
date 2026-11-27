const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllStudents
} = require("../controllers/adminController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Get admin dashboard statistics
router.get("/dashboard", protect, adminOnly, getDashboardStats);

// Get all registered students
router.get("/students", protect, adminOnly, getAllStudents);

module.exports = router;