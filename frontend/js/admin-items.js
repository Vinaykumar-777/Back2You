// CAMPUSFIND - ADMIN ITEM MANAGEMENT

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

    // LOAD REPORTED ITEMS
    function getItems() {
        try {
            const items = JSON.parse(
                localStorage.getItem("campusFindItems") || "[]"
            );

            return Array.isArray(items) ? items : [];

        } catch (error) {
            console.error("Unable to load items:", error);
            return [];
        }
    }

    // UPDATE STATISTICS
    function updateItemStats(items) {

        totalItems.textContent = items.length;

        pendingItems.textContent = items.filter(
            item => (item.status || "Pending") === "Pending"
        ).length;

        approvedItems.textContent = items.filter(
            item => item.status === "Approved"
        ).length;

        rejectedItems.textContent = items.filter(
            item => item.status === "Rejected"
        ).length;
    }

    // CREATE TABLE CELL
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value || "Not provided";
        return cell;
    }

    // DISPLAY ITEMS
    function displayItems() {

        const items = getItems();

        itemsTableBody.innerHTML = "";

        items.forEach(function(item) {

            const row = document.createElement("tr");

            row.dataset.itemId = item.id;
            row.dataset.status = item.status || "Pending";

            row.appendChild(createCell(item.name));

            row.appendChild(
                createCell(item.category || item.type)
            );

            row.appendChild(createCell(item.location));

            row.appendChild(
                createCell(item.reportedBy || item.studentName || "Student")
            );

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            const currentStatus = item.status || "Pending";

            statusBadge.className =
                "admin-status " + currentStatus.toLowerCase();

            statusBadge.textContent = currentStatus;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionsCell = document.createElement("td");
            actionsCell.className = "admin-actions";

            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.className = "approve-btn";
            approveButton.dataset.action = "approve";

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.className = "reject-btn";
            rejectButton.dataset.action = "reject";

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.dataset.action = "delete";

            actionsCell.appendChild(approveButton);
            actionsCell.appendChild(rejectButton);
            actionsCell.appendChild(deleteButton);

            row.appendChild(actionsCell);

            itemsTableBody.appendChild(row);

        });

        updateItemStats(items);
        filterItems();
    }

    // SEARCH AND FILTER
    function filterItems() {

        const searchText = itemSearch.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        const rows = itemsTableBody.querySelectorAll("tr");

        let visibleCount = 0;

        rows.forEach(function(row) {

            const rowText = row.textContent.toLowerCase();

            const matchesSearch = rowText.includes(searchText);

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
    }

    // HANDLE APPROVE, REJECT AND DELETE
    itemsTableBody.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const row = button.closest("tr");

        if (!row) return;

        const itemId = row.dataset.itemId;
        const action = button.dataset.action;

        let items = getItems();

        const itemIndex = items.findIndex(function(item) {
            return item.id === itemId;
        });

        if (itemIndex === -1) {
            alert("Item not found. Please refresh the page.");
            return;
        }

        if (action === "delete") {

            const confirmed = confirm(
                "Are you sure you want to delete this item?"
            );

            if (!confirmed) return;

            items.splice(itemIndex, 1);

        } else if (action === "approve") {

            items[itemIndex].status = "Approved";

        } else if (action === "reject") {

            items[itemIndex].status = "Rejected";

        } else {
            return;
        }

        try {

            localStorage.setItem(
                "campusFindItems",
                JSON.stringify(items)
            );

            if (action === "approve") {
                alert("Item approved successfully!");
            }

            if (action === "reject") {
                alert("Item rejected successfully!");
            }

            if (action === "delete") {
                alert("Item deleted successfully!");
            }

            displayItems();

        } catch (error) {

            console.error("Unable to update item:", error);

            alert("Unable to save the changes. Please try again.");

        }

    });

    // SEARCH EVENT
    itemSearch.addEventListener("input", filterItems);

    // FILTER EVENT
    statusFilter.addEventListener("change", filterItems);

    // INITIAL LOAD
    displayItems();

    console.log("CampusFind Admin Items loaded successfully!");

});