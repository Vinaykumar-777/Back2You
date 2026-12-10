// BACK2YOU - ADMIN DASHBOARD

const ADMIN_DASHBOARD_API =
    "https://back2you-5fqz.onrender.com/api/admin/dashboard";

const ADMIN_ITEMS_API =
    "https://back2you-5fqz.onrender.com/api/items";

document.addEventListener("DOMContentLoaded", function() {

    const token = localStorage.getItem("campusFindToken");

    const dashboardMessage =
        document.getElementById("adminDashboardMessage");

    const recentItemsList =
        document.getElementById("recentItemsList");

    function showMessage(message) {
        dashboardMessage.textContent = message;
        dashboardMessage.hidden = false;
    }

    function formatStatus(status) {
        if (!status) return "Available";

        return status.charAt(0).toUpperCase() + status.slice(1);
    }

    async function loadStatistics() {
        const response = await fetch(ADMIN_DASHBOARD_API, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to load dashboard statistics."
            );
        }

        const stats = data.statistics;

        document.getElementById("totalStudents").textContent =
            stats.totalStudents ? ? 0;

        document.getElementById("totalItems").textContent =
            stats.totalItems ? ? 0;

        document.getElementById("totalLostItems").textContent =
            stats.totalLostItems ? ? 0;

        document.getElementById("totalFoundItems").textContent =
            stats.totalFoundItems ? ? 0;

        document.getElementById("pendingClaims").textContent =
            stats.pendingClaims ? ? 0;
    }

    async function loadRecentItems() {
        const response = await fetch(ADMIN_ITEMS_API);

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to load reported items."
            );
        }

        const items = Array.isArray(data.items) ? data.items : [];

        recentItemsList.innerHTML = "";

        if (items.length === 0) {
            recentItemsList.innerHTML = `
                <tr>
                    <td colspan="4">No reported items found.</td>
                </tr>
            `;
            return;
        }

        items.slice(0, 5).forEach(function(item) {

            const row = document.createElement("tr");

            [
                item.itemName || "N/A",
                item.type ? item.type.toUpperCase() : "N/A",
                item.location || "N/A",
                formatStatus(item.status)
            ].forEach(function(value) {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            recentItemsList.appendChild(row);

        });
    }

    async function loadAdminDashboard() {

        if (!token) {
            showMessage("Please log in as administrator.");
            recentItemsList.innerHTML = `
                <tr>
                    <td colspan="4">Administrator login required.</td>
                </tr>
            `;
            return;
        }

        try {
            await loadStatistics();
            await loadRecentItems();

        } catch (error) {
            console.error("Admin dashboard error:", error);
            showMessage(error.message);
        }
    }

    loadAdminDashboard();

});