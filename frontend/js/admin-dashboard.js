// BACK2YOU - STUDENT DASHBOARD

const DASHBOARD_API_URL =
    "https://back2you-5fqz.onrender.com/api";

document.addEventListener("DOMContentLoaded", function() {

    const token = localStorage.getItem("campusFindToken");

    const itemsList = document.getElementById("myItemsList");
    const recentClaims = document.getElementById("recentClaims");

    const totalItemsCount = document.getElementById("totalItemsCount");
    const lostItemsCount = document.getElementById("lostItemsCount");
    const foundItemsCount = document.getElementById("foundItemsCount");
    const pendingClaimsCount = document.getElementById("pendingClaimsCount");

    function formatStatus(status) {
        const value = (status || "available").toLowerCase();

        if (value === "claimed") return "Claimed";
        if (value === "returned") return "Returned";

        return "Available";
    }

    function formatDate(dateValue) {
        if (!dateValue) return "Date unavailable";

        const date = new Date(dateValue);

        return isNaN(date.getTime()) ?
            "Date unavailable" :
            date.toLocaleDateString("en-IN");
    }

    async function loadMyItems() {

        if (!itemsList) return;

        try {
            const response = await fetch(
                `${DASHBOARD_API_URL}/items/my`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load reported items.");
            }

            const reports = Array.isArray(data.items) ? data.items : [];

            const lostItems = reports.filter(
                item => item.type === "lost"
            ).length;

            const foundItems = reports.filter(
                item => item.type === "found"
            ).length;

            totalItemsCount.textContent = reports.length;
            lostItemsCount.textContent = lostItems;
            foundItemsCount.textContent = foundItems;

            itemsList.innerHTML = "";

            if (reports.length === 0) {
                itemsList.innerHTML = `
                    <tr>
                        <td colspan="4">No items reported yet.</td>
                    </tr>
                `;
                return;
            }

            reports.forEach(function(item) {

                const row = document.createElement("tr");

                [
                    item.itemName,
                    item.type ? item.type.toUpperCase() : "-",
                    item.location,
                    formatStatus(item.status)
                ].forEach(function(value) {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                itemsList.appendChild(row);

            });

        } catch (error) {
            console.error("Dashboard items error:", error);

            itemsList.innerHTML = `
                <tr>
                    <td colspan="4">Unable to load reported items.</td>
                </tr>
            `;
        }
    }

    async function loadMyClaims() {

        if (!recentClaims) return;

        try {
            const response = await fetch(
                `${DASHBOARD_API_URL}/claims/my`, {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load claims.");
            }

            const claims = Array.isArray(data.claims) ? data.claims : [];

            const pending = claims.filter(
                claim => claim.status === "pending"
            ).length;

            pendingClaimsCount.textContent = pending;

            recentClaims.innerHTML = "";

            if (claims.length === 0) {
                recentClaims.textContent = "No claims submitted yet.";
                return;
            }

            claims.slice(0, 3).forEach(function(claim) {

                const summary = document.createElement("div");
                summary.className = "claim-summary";

                const details = document.createElement("div");

                const heading = document.createElement("h3");
                heading.textContent =
                    (claim.item && claim.item.itemName) || "Item unavailable";

                const date = document.createElement("p");
                date.textContent =
                    "Claim submitted: " + formatDate(claim.createdAt);

                const status = document.createElement("span");
                status.className =
                    claim.status === "approved" ?
                    "status-found" :
                    "status-pending";

                status.textContent =
                    (claim.status || "pending").charAt(0).toUpperCase() +
                    (claim.status || "pending").slice(1);

                details.appendChild(heading);
                details.appendChild(date);

                summary.appendChild(details);
                summary.appendChild(status);

                recentClaims.appendChild(summary);

            });

        } catch (error) {
            console.error("Dashboard claims error:", error);
            recentClaims.textContent = "Unable to load recent claims.";
        }
    }

    if (!token) {
        if (itemsList) {
            itemsList.innerHTML = `
                <tr>
                    <td colspan="4">Please log in to view your dashboard.</td>
                </tr>
            `;
        }

        if (recentClaims) {
            recentClaims.textContent = "Please log in to view your claims.";
        }

        return;
    }

    loadMyItems();
    loadMyClaims();

});