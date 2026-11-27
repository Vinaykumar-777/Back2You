// BACK2YOU - ADMIN ITEM MANAGEMENT

const ADMIN_ITEMS_API_URL =
    "https://back2you-5fqz.onrender.com/api/items";

document.addEventListener("DOMContentLoaded", function() {

    const itemsTableBody = document.getElementById("itemsTableBody");
    const itemSearch = document.getElementById("itemSearch");
    const statusFilter = document.getElementById("statusFilter");
    const noItemsMessage = document.getElementById("noItemsMessage");

    const totalItems = document.getElementById("totalItems");
    const pendingItems = document.getElementById("pendingItems");
    const approvedItems = document.getElementById("approvedItems");
    const rejectedItems = document.getElementById("rejectedItems");

    if (!itemsTableBody || !itemSearch || !statusFilter ||
        !noItemsMessage || !totalItems || !pendingItems ||
        !approvedItems || !rejectedItems) {

        console.error("Admin items HTML elements are missing.");
        return;
    }

    let allItems = [];

    // FORMAT ITEM STATUS
    function formatStatus(status) {

        const value = (status || "available").toLowerCase();

        if (value === "claimed") return "Claimed";
        if (value === "returned") return "Returned";

        return "Available";
    }

    // CREATE TABLE CELL
    function createCell(value) {

        const cell = document.createElement("td");

        cell.textContent = value || "Not provided";

        return cell;
    }

    // UPDATE STATISTICS
    function updateItemStats(items) {

        totalItems.textContent = items.length;

        // These existing cards are retained for compatibility.
        // Pending, Approved and Rejected are not Item model statuses.
        pendingItems.textContent = items.filter(
            item => !item.status || item.status === "available"
        ).length;

        approvedItems.textContent = items.filter(
            item => item.status === "claimed"
        ).length;

        rejectedItems.textContent = items.filter(
            item => item.status === "returned"
        ).length;
    }

    // DISPLAY ITEMS
    function displayItems(items) {

        itemsTableBody.innerHTML = "";

        if (items.length === 0) {

            noItemsMessage.hidden = false;
            noItemsMessage.textContent = "No matching items found.";

            return;
        }

        noItemsMessage.hidden = true;

        items.forEach(function(item) {

            const row = document.createElement("tr");

            row.dataset.itemId = item._id;
            row.dataset.status = formatStatus(item.status).toLowerCase();

            row.appendChild(createCell(item.itemName));

            row.appendChild(
                createCell(
                    item.category + " (" +
                    (item.type || "").toUpperCase() + ")"
                )
            );

            row.appendChild(createCell(item.location));

            const reporter = item.reportedBy;

            row.appendChild(
                createCell(
                    reporter && typeof reporter === "object" ?
                    reporter.name :
                    "Student"
                )
            );

            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");

            const status = formatStatus(item.status);

            statusBadge.className =
                "admin-status " + status.toLowerCase();

            statusBadge.textContent = status;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            itemsTableBody.appendChild(row);

        });

        filterItems();
    }

    // SEARCH AND FILTER
    function filterItems() {

        const searchText = itemSearch.value.toLowerCase().trim();

        const selectedStatus = statusFilter.value.toLowerCase();

        const rows = itemsTableBody.querySelectorAll("tr");

        let visibleCount = 0;

        rows.forEach(function(row) {

            const matchesSearch =
                row.textContent.toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = matchesSearch && matchesStatus;

            row.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });

        noItemsMessage.hidden = visibleCount !== 0;

        if (visibleCount === 0) {
            noItemsMessage.textContent = "No matching items found.";
        }
    }

    // LOAD ITEMS FROM MONGODB THROUGH BACKEND
    async function loadItems() {

        itemsTableBody.innerHTML = `
            <tr>
                <td colspan="5">Loading reported items...</td>
            </tr>
        `;

        try {

            const response = await fetch(ADMIN_ITEMS_API_URL);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load reported items."
                );
            }

            allItems = Array.isArray(data.items) ? data.items : [];

            updateItemStats(allItems);

            displayItems(allItems);

            console.log(
                "Back2You admin items loaded:",
                allItems.length
            );

        } catch (error) {

            console.error("Admin items loading error:", error);

            itemsTableBody.innerHTML = "";

            noItemsMessage.hidden = false;

            noItemsMessage.textContent =
                error.message || "Unable to connect to the backend.";

        }
    }

    // SEARCH AND FILTER EVENTS
    itemSearch.addEventListener("input", filterItems);

    statusFilter.addEventListener("change", filterItems);

    // INITIAL LOAD
    loadItems();

});