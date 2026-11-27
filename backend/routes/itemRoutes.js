const express = require("express");

const router = express.Router();

const {
    createItem,
    getItems,
    getItemById,
    getMyItems,
    updateItem,
    deleteItem
} = require("../controllers/itemController");

const { protect } = require("../middleware/authMiddleware");

// Get all items (public)
router.get("/", getItems);

// Report a lost or found item (login required)
router.post("/", protect, createItem);

// Get items reported by logged-in student
router.get("/my", protect, getMyItems);

// Update an item
router.put("/:id", protect, updateItem);

// Delete an item
router.delete("/:id", protect, deleteItem);

// Get a single item
router.get("/:id", getItemById);

module.exports = router;