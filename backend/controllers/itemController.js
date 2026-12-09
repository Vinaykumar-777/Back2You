const Item = require("../models/Item");

// REPORT A LOST OR FOUND ITEM
const createItem = async(req, res) => {
    try {
        const {
            itemName,
            category,
            description,
            location,
            date,
            image,
            type
        } = req.body;

        if (!itemName || !category || !description ||
            !location || !date || !type) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        if (!["lost", "found"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be lost or found."
            });
        }

        const newItem = await Item.create({
            itemName,
            category,
            description,
            location,
            date,
            image: image || "",
            type,
            reportedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Item reported successfully!",
            item: newItem
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to report item.",
            error: error.message
        });
    }
};


// GET ALL ITEMS WITH SEARCH AND FILTERS
const getItems = async(req, res) => {
    try {
        const { search, category, location, type, status } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { itemName: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (type) {
            if (!["lost", "found"].includes(type)) {
                return res.status(400).json({
                    success: false,
                    message: "Type must be lost or found."
                });
            }

            filter.type = type;
        }

        if (status) {
            const allowedStatuses = ["available", "claimed", "returned"];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid item status."
                });
            }

            filter.status = status;
        }

        const items = await Item.find(filter)
            .populate("reportedBy", "name studentId email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch items.",
            error: error.message
        });
    }
};


// GET A SINGLE ITEM
const getItemById = async(req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name studentId email");

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid item ID."
        });
    }
};


// GET ITEMS REPORTED BY LOGGED-IN STUDENT
const getMyItems = async(req, res) => {
    try {
        const items = await Item.find({
            reportedBy: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch your items.",
            error: error.message
        });
    }
};


// UPDATE OWN ITEM
const updateItem = async(req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        if (item.reportedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own items."
            });
        }

        if (req.body.type !== undefined &&
            !["lost", "found"].includes(req.body.type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be lost or found."
            });
        }

        const allowedFields = [
            "itemName",
            "category",
            "description",
            "location",
            "date",
            "image",
            "type"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        await item.save();

        res.status(200).json({
            success: true,
            message: "Item updated successfully!",
            item
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update item.",
            error: error.message
        });
    }
};


// DELETE OWN ITEM
const deleteItem = async(req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        if (item.reportedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own items."
            });
        }

        await item.deleteOne();

        res.status(200).json({
            success: true,
            message: "Item deleted successfully!"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to delete item.",
            error: error.message
        });
    }
};


module.exports = {
    createItem,
    getItems,
    getItemById,
    getMyItems,
    updateItem,
    deleteItem
};