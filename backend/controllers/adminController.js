const User = require("../models/User");
const Item = require("../models/Item");
const Claim = require("../models/Claim");

// GET ADMIN DASHBOARD STATISTICS
const getDashboardStats = async(req, res) => {
    try {
        const totalStudents = await User.countDocuments({
            role: "student"
        });

        const totalItems = await Item.countDocuments();

        const totalLostItems = await Item.countDocuments({
            type: "lost"
        });

        const totalFoundItems = await Item.countDocuments({
            type: "found"
        });

        const totalClaims = await Claim.countDocuments();

        const pendingClaims = await Claim.countDocuments({
            status: "pending"
        });

        const approvedClaims = await Claim.countDocuments({
            status: "approved"
        });

        const rejectedClaims = await Claim.countDocuments({
            status: "rejected"
        });

        res.status(200).json({
            success: true,
            statistics: {
                totalStudents,
                totalItems,
                totalLostItems,
                totalFoundItems,
                totalClaims,
                pendingClaims,
                approvedClaims,
                rejectedClaims
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch admin dashboard statistics.",
            error: error.message
        });
    }
};


// GET ALL REGISTERED STUDENTS
const getAllStudents = async(req, res) => {
    try {
        const students = await User.find({
                role: "student"
            })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: students.length,
            students
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch students.",
            error: error.message
        });
    }
};


module.exports = {
    getDashboardStats,
    getAllStudents
};