const User = require("../models/User");
const bcrypt = require("bcryptjs");

// GET STUDENT PROFILE
const getProfile = async(req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch profile.",
            error: error.message
        });
    }
};


// UPDATE STUDENT PROFILE
const updateProfile = async(req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const studentId = String(req.body.studentId || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();

        if (!name || !studentId || !email) {
            return res.status(400).json({
                success: false,
                message: "Name, student ID and email are required."
            });
        }

        if (name.length < 3) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 3 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email },
                { studentId }
            ],
            _id: { $ne: req.user.id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or student ID is already registered."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id, {
                name,
                studentId,
                email
            }, {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update profile.",
            error: error.message
        });
    }
};


// CHANGE STUDENT PASSWORD
const changePassword = async(req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 6 characters."
            });
        }

        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to change password.",
            error: error.message
        });
    }
};


module.exports = {
    getProfile,
    updateProfile,
    changePassword
};