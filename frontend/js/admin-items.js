// BACK2YOU - ADMIN ITEM MANAGEMENT

const ADMIN_ITEMS_API_URL =
    "https://back2you-5fqz.onrender.com/api/items";

document.addEventListener("DOMContentLoaded", function() {

    const itemsTableBody = document.getElementById("itemsTableBody");
    const itemSearch = document.getElementById("itemSearch");
    const statusFilter = document.getElementById("statusFilter");
    const typeFilter = document.getElementById("typeFilter");
    const itemsMessage = document.getElementById("itemsMessage");

    if (!itemsTableBody || !itemSearch || !statusFilter ||
        !typeFilter || !itemsMessage) {
        console.error("Admin items page elements are missing.");
        return;
    }

    let allItems = [];

    function showMessage(message, type) {
        itemsMessage.textContent = message;
        itemsMessage.hidden = false;
        itemsMessage.style.color =
            type === "error" ? "red" : "green";
    }

    function escapeHTML(value) {
        return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function(char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    function formatDate(dateValue) {
        if (!dateValue) return "N/A";

        const date = new Date(dateValue);

        return isNaN(date.getTime()) ?
            "N/A" :
            date.toLocaleDateString("en-IN");
    }

    function displayItems(items) {
        itemsTableBody.innerHTML = "";

        if (items.length === 0) {
            itemsTableBody.innerHTML =
                '<tr><td colspan="6">No items found.</td></tr>';
            return;
        }

        items.forEach(function(item) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.itemName)}</td>
                <td>${escapeHTML(item.category)}</td>
                <td>${escapeHTML(item.type)}</td>
                <td>${escapeHTML(item.location)}</td>
                <td>${formatDate(item.date)}</td>
                <td>${escapeHTML(item.status)}</td>
            `;

            itemsTableBody.appendChild(row);
        });
    }

    function filterItems() {
        const searchValue = itemSearch.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;
        const selectedType = typeFilter.value;

        const filteredItems = allItems.filter(function(item) {
            const matchesSearch =
                (item.itemName || "").toLowerCase().includes(searchValue) ||
                (item.category || "").toLowerCase().includes(searchValue) ||
                (item.location || "").toLowerCase().includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                item.status === selectedStatus;

            const matchesType =
                selectedType === "all" ||
                item.type === selectedType;

            return matchesSearch && matchesStatus && matchesType;
        });

        displayItems(filteredItems);
    }

    async function loadItems() {
        try {
            itemsTableBody.innerHTML =
                '<tr><td colspan="6">Loading items...</td></tr>';

            const response = await fetch(ADMIN_ITEMS_API_URL);
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to load items.");
            }

            allItems = Array.isArray(data.items) ? data.items : [];

            itemsMessage.hidden = true;
            filterItems();

        } catch (error) {
            console.error("Admin items error:", error);

            itemsTableBody.innerHTML =
                '<tr><td colspan="6">Unable to load items.</td></tr>';

            showMessage(
                error.message || "Unable to connect to server.",
                "error"
            );
        }
    }

    itemSearch.addEventListener("input", filterItems);
    statusFilter.addEventListener("change", filterItems);
    typeFilter.addEventListener("change", filterItems);

    loadItems();
});