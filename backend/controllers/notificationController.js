const Notification = require("../models/Notification");

// GET ALL NOTIFICATIONS FOR LOGGED-IN STUDENT
const getMyNotifications = async(req, res) => {
    try {
        const notifications = await Notification.find({
                recipient: req.user.id
            })
            .populate("relatedItem", "itemName image")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch notifications.",
            error: error.message
        });
    }
};


// MARK ONE NOTIFICATION AS READ
const markNotificationAsRead = async(req, res) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            recipient: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        notification.isRead = true;
        await notification.save();

        res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update notification.",
            error: error.message
        });
    }
};


// MARK ALL NOTIFICATIONS AS READ
const markAllNotificationsAsRead = async(req, res) => {
    try {
        await Notification.updateMany({
            recipient: req.user.id,
            isRead: false
        }, {
            $set: { isRead: true }
        });

        res.status(200).json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update notifications.",
            error: error.message
        });
    }
};


// DELETE ONE NOTIFICATION
const deleteNotification = async(req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete notification.",
            error: error.message
        });
    }
};


module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
};