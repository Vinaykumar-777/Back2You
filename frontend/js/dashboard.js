// CAMPUSFIND - STUDENT DASHBOARD

document.addEventListener("DOMContentLoaded", function() {

    // GET SAVED CLAIMS
    const claims = JSON.parse(
        localStorage.getItem("campusFindClaims") || "[]"
    );

    // GET SAVED ITEM REPORTS
    const reports = JSON.parse(
        localStorage.getItem("campusFindItems") || "[]"
    );

    // UPDATE DASHBOARD STATISTICS

    const statCards = document.querySelectorAll(
        ".dashboard-stat-card h3"
    );

    const lostItems = reports.filter(
        item => item.type === "Lost"
    ).length;

    const foundItems = reports.filter(
        item => item.type === "Found"
    ).length;

    const pendingClaims = claims.filter(
        claim => claim.status === "Pending"
    ).length;

    if (statCards.length >= 4) {
        statCards[0].textContent = reports.length;
        statCards[1].textContent = lostItems;
        statCards[2].textContent = foundItems;
        statCards[3].textContent = pendingClaims;
    }

    // DISPLAY REPORTED ITEMS

    const itemsList = document.getElementById("myItemsList");

    if (itemsList) {

        itemsList.innerHTML = "";

        if (reports.length === 0) {

            itemsList.innerHTML = `
                <tr>
                    <td colspan="4">No items reported yet.</td>
                </tr>
            `;

        } else {

            [...reports].reverse().forEach(function(item) {

                const row = document.createElement("tr");

                const values = [
                    item.name,
                    item.type,
                    item.location
                ];

                values.forEach(function(value) {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                const statusCell = document.createElement("td");
                const status = document.createElement("span");

                status.className = item.status === "Found" ?
                    "status-found" :
                    "status-pending";

                status.textContent = item.status || "Pending";

                statusCell.appendChild(status);
                row.appendChild(statusCell);

                itemsList.appendChild(row);

            });

        }

    }

    // DISPLAY RECENT CLAIMS

    const recentClaims = document.getElementById("recentClaims");

    if (recentClaims) {

        recentClaims.innerHTML = "";

        if (claims.length === 0) {

            recentClaims.textContent = "No claims submitted yet.";

        } else {

            [...claims].reverse().slice(0, 3).forEach(function(claim) {

                const summary = document.createElement("div");
                summary.className = "claim-summary";

                const details = document.createElement("div");

                const heading = document.createElement("h3");
                heading.textContent = claim.itemName;

                const date = document.createElement("p");
                date.textContent = "Claim submitted: " +
                    new Date(claim.dateSubmitted).toLocaleDateString("en-IN");

                const status = document.createElement("span");

                status.className = claim.status === "Approved" ?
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

    }

});