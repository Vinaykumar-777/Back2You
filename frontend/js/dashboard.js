// BACK2YOU - STUDENT DASHBOARD

const DASHBOARD_API_URL = "https://back2you-5fqz.onrender.com/api";

document.addEventListener("DOMContentLoaded", function() {

    const token = localStorage.getItem("campusFindToken");

    const itemsList = document.getElementById("myItemsList");
    const recentClaims = document.getElementById("recentClaims");

    // SAFELY LOAD EXISTING CLAIMS
    function getSavedClaims() {
        try {
            const claims = JSON.parse(
                localStorage.getItem("campusFindClaims") || "[]"
            );

            return Array.isArray(claims) ? claims : [];

        } catch (error) {
            console.error("Unable to load saved claims:", error);
            return [];
        }
    }

    // DISPLAY STATUS
    function formatStatus(status) {
        const value = (status || "available").toLowerCase();

        if (value === "claimed") return "Claimed";
        if (value === "returned") return "Returned";

        return "Available";
    }

    // LOAD STUDENT'S REPORTED ITEMS FROM BACKEND
    async function loadMyItems() {

        if (!itemsList) return;

        if (!token) {
            itemsList.innerHTML = `
                <tr>
                    <td colspan="4">Please log in to view your reported items.</td>
                </tr>
            `;
            return;
        }

        itemsList.innerHTML = `
            <tr>
                <td colspan="4">Loading your reported items...</td>
            </tr>
        `;

        try {

            const response = await fetch(
                `${DASHBOARD_API_URL}/items/my`, {
                    method: "GET",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load your reported items."
                );
            }

            const reports = Array.isArray(data.items) ? data.items : [];

            // UPDATE DASHBOARD STATISTICS
            const statCards = document.querySelectorAll(
                ".dashboard-stat-card h3"
            );

            const lostItems = reports.filter(
                item => item.type === "lost"
            ).length;

            const foundItems = reports.filter(
                item => item.type === "found"
            ).length;

            const claims = getSavedClaims();

            const pendingClaims = claims.filter(
                claim =>
                (claim.status || "").toLowerCase() === "pending"
            ).length;

            if (statCards.length >= 4) {
                statCards[0].textContent = reports.length;
                statCards[1].textContent = lostItems;
                statCards[2].textContent = foundItems;
                statCards[3].textContent = pendingClaims;
            }

            // DISPLAY REPORTED ITEMS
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

                const values = [
                    item.itemName,
                    item.type ? item.type.toUpperCase() : "-",
                    item.location,
                    formatStatus(item.status)
                ];

                values.forEach(function(value) {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                itemsList.appendChild(row);

            });

            console.log("Student reported items loaded successfully.");

        } catch (error) {

            console.error("Dashboard items error:", error);

            itemsList.innerHTML = `
                <tr>
                    <td colspan="4">${error.message}</td>
                </tr>
            `;
        }
    }

    // DISPLAY RECENT CLAIMS
    function displayRecentClaims() {

        if (!recentClaims) return;

        const claims = getSavedClaims();

        recentClaims.innerHTML = "";

        if (claims.length === 0) {
            recentClaims.textContent = "No claims submitted yet.";
            return;
        }

        [...claims].reverse().slice(0, 3).forEach(function(claim) {

            const summary = document.createElement("div");
            summary.className = "claim-summary";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = claim.itemName || "Reported Item";

            const date = document.createElement("p");

            date.textContent = claim.dateSubmitted ?
                "Claim submitted: " +
                new Date(claim.dateSubmitted).toLocaleDateString("en-IN") :
                "Claim submitted";

            const status = document.createElement("span");

            status.className =
                (claim.status || "").toLowerCase() === "approved" ?
                "status-found" :
                "status-pending";

            status.textContent = claim.status || "Pending";

            details.appendChild(heading);
            details.appendChild(date);

            summary.appendChild(details);
            summary.appendChild(status);

            recentClaims.appendChild(summary);

        });
    }

    // INITIAL LOAD
    loadMyItems();
    displayRecentClaims();

});