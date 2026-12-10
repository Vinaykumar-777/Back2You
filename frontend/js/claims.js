// BACK2YOU - MY CLAIMS PAGE

const MY_CLAIMS_API_URL =
    "https://back2you-5fqz.onrender.com/api/claims/my";

document.addEventListener("DOMContentLoaded", function() {

    const claimsTableBody = document.getElementById("claimsTableBody");
    const claimsMessage = document.getElementById("claimsMessage");

    const totalClaims = document.getElementById("totalClaims");
    const pendingClaims = document.getElementById("pendingClaims");
    const approvedClaims = document.getElementById("approvedClaims");
    const rejectedClaims = document.getElementById("rejectedClaims");

    const token = localStorage.getItem("campusFindToken");

    if (!claimsTableBody || !claimsMessage) {
        console.error("My Claims HTML elements are missing.");
        return;
    }

    function showMessage(message) {
        claimsMessage.textContent = message;
        claimsMessage.hidden = false;
    }

    function formatDate(dateValue) {
        if (!dateValue) return "N/A";

        const date = new Date(dateValue);

        return isNaN(date.getTime()) ?
            "N/A" :
            date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    }

    function updateStatistics(claims) {
        totalClaims.textContent = claims.length;

        pendingClaims.textContent =
            claims.filter(claim => claim.status === "pending").length;

        approvedClaims.textContent =
            claims.filter(claim => claim.status === "approved").length;

        rejectedClaims.textContent =
            claims.filter(claim => claim.status === "rejected").length;
    }

    function displayClaims(claims) {
        claimsTableBody.innerHTML = "";

        if (claims.length === 0) {
            claimsTableBody.innerHTML = `
                <tr>
                    <td colspan="4">No claims submitted yet.</td>
                </tr>
            `;
            return;
        }

        claims.forEach(function(claim) {

            const row = document.createElement("tr");
            const item = claim.item || {};

            const claimId = claim._id ?
                claim._id.slice(-8).toUpperCase() :
                "N/A";

            const itemName = item.itemName || "Item unavailable";
            const date = formatDate(claim.createdAt);
            const status = (claim.status || "pending").toLowerCase();

            const statusCell = document.createElement("td");
            const statusLabel = document.createElement("span");

            statusLabel.className = `claim-${status}`;
            statusLabel.textContent =
                status.charAt(0).toUpperCase() + status.slice(1);

            [
                claimId,
                itemName,
                date
            ].forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            statusCell.appendChild(statusLabel);
            row.appendChild(statusCell);

            claimsTableBody.appendChild(row);
        });
    }

    async function loadMyClaims() {

        if (!token) {
            claimsTableBody.innerHTML = `
                <tr>
                    <td colspan="4">Please log in to view your claims.</td>
                </tr>
            `;
            showMessage("You must log in before viewing your claims.");
            return;
        }

        try {
            const response = await fetch(MY_CLAIMS_API_URL, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load your claims.");
            }

            const claims = Array.isArray(data.claims) ?
                data.claims :
                [];

            updateStatistics(claims);
            displayClaims(claims);

        } catch (error) {
            console.error("My Claims error:", error);

            claimsTableBody.innerHTML = `
                <tr>
                    <td colspan="4">Unable to load your claims.</td>
                </tr>
            `;

            showMessage(error.message || "Unable to connect to server.");
        }
    }

    loadMyClaims();

});