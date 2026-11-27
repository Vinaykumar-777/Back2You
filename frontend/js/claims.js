// CAMPUSFIND - MY CLAIMS PAGE

document.addEventListener("DOMContentLoaded", function() {

    const claimsTable = document.querySelector(".claims-table tbody");

    if (!claimsTable) {
        console.error("Claims table not found!");
        return;
    }

    // Read saved claims from browser storage
    const claims = JSON.parse(
        localStorage.getItem("campusFindClaims") || "[]"
    );

    // Clear sample records
    claimsTable.innerHTML = "";

    if (claims.length === 0) {
        claimsTable.innerHTML = `
            <tr>
                <td colspan="4">No claims submitted yet.</td>
            </tr>
        `;
    } else {

        claims.forEach(function(claim) {

            const row = document.createElement("tr");

            const date = new Date(claim.dateSubmitted)
                .toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                });

            let statusClass = "claim-pending";

            if (claim.status === "Approved") {
                statusClass = "claim-approved";
            } else if (claim.status === "Rejected") {
                statusClass = "claim-rejected";
            }

            const values = [
                claim.id,
                claim.itemName,
                date
            ];

            values.forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value || "-";
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const statusLabel = document.createElement("span");

            statusLabel.className = statusClass;
            statusLabel.textContent = claim.status || "Pending";

            statusCell.appendChild(statusLabel);
            row.appendChild(statusCell);

            claimsTable.appendChild(row);

        });
    }

    // Update claim statistics
    const total = claims.length;
    const pending = claims.filter(c => c.status === "Pending").length;
    const approved = claims.filter(c => c.status === "Approved").length;
    const rejected = claims.filter(c => c.status === "Rejected").length;

    const stats = document.querySelectorAll(".claims-stat-card p");

    if (stats.length >= 4) {
        stats[0].textContent = total;
        stats[1].textContent = pending;
        stats[2].textContent = approved;
        stats[3].textContent = rejected;
    }

});