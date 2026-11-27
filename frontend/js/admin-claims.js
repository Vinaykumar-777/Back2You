// CAMPUSFIND - ADMIN CLAIM MANAGEMENT

document.addEventListener("DOMContentLoaded", function() {

    const claimsTableBody = document.getElementById("claimsTableBody");
    const claimSearch = document.getElementById("claimSearch");
    const claimStatusFilter = document.getElementById("claimStatusFilter");
    const noClaimsMessage = document.getElementById("noClaimsMessage");

    const totalClaims = document.getElementById("totalClaims");
    const pendingClaims = document.getElementById("pendingClaims");
    const approvedClaims = document.getElementById("approvedClaims");
    const rejectedClaims = document.getElementById("rejectedClaims");

    if (!claimsTableBody || !claimSearch || !claimStatusFilter ||
        !noClaimsMessage || !totalClaims || !pendingClaims ||
        !approvedClaims || !rejectedClaims) {

        console.error("Admin claims HTML elements are missing.");
        return;
    }

    // LOAD CLAIMS
    function getClaims() {
        try {
            const claims = JSON.parse(
                localStorage.getItem("campusFindClaims") || "[]"
            );

            return Array.isArray(claims) ? claims : [];

        } catch (error) {
            console.error("Unable to load claims:", error);
            return [];
        }
    }

    // SAVE NOTIFICATION
    function createNotification(claim, newStatus) {

        try {

            const notifications = JSON.parse(
                localStorage.getItem("campusFindNotifications") || "[]"
            );

            if (!Array.isArray(notifications)) {
                throw new Error("Invalid notification storage.");
            }

            const notification = {
                id: "notification-" + Date.now() + "-" + Math.random(),
                claimId: claim.id,
                title: newStatus === "Approved" ?
                    "Claim Approved!" : "Claim Rejected",
                message: newStatus === "Approved" ?
                    "Your claim for " + claim.itemName + " has been approved." : "Your claim for " + claim.itemName + " has been rejected.",
                date: new Date().toLocaleString("en-IN"),
                icon: newStatus === "Approved" ? "✅" : "❌",
                read: false
            };

            notifications.unshift(notification);

            localStorage.setItem(
                "campusFindNotifications",
                JSON.stringify(notifications)
            );

        } catch (error) {

            console.error("Unable to create notification:", error);

        }
    }

    // UPDATE STATISTICS
    function updateStats(claims) {

        totalClaims.textContent = claims.length;

        pendingClaims.textContent = claims.filter(
            claim => (claim.status || "Pending") === "Pending"
        ).length;

        approvedClaims.textContent = claims.filter(
            claim => claim.status === "Approved"
        ).length;

        rejectedClaims.textContent = claims.filter(
            claim => claim.status === "Rejected"
        ).length;
    }

    // CREATE TABLE CELL
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value || "Not provided";
        return cell;
    }

    // DISPLAY CLAIMS
    function displayClaims() {

        const claims = getClaims();

        claimsTableBody.innerHTML = "";

        claims.forEach(function(claim) {

            const row = document.createElement("tr");

            row.dataset.status = claim.status || "Pending";
            row.dataset.claimId = claim.id;

            row.appendChild(createCell(claim.id));
            row.appendChild(createCell(claim.studentName));
            row.appendChild(createCell(claim.itemName));
            row.appendChild(createCell(claim.studentEmail));
            row.appendChild(createCell(claim.ownershipProof));

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            const currentStatus = claim.status || "Pending";

            statusBadge.className =
                "admin-status " + currentStatus.toLowerCase();

            statusBadge.textContent = currentStatus;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionsCell = document.createElement("td");
            actionsCell.className = "admin-claim-actions";

            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.className = "approve-btn";
            approveButton.dataset.action = "approve";

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.className = "reject-btn";
            rejectButton.dataset.action = "reject";

            actionsCell.appendChild(approveButton);
            actionsCell.appendChild(rejectButton);

            row.appendChild(actionsCell);

            claimsTableBody.appendChild(row);

        });

        updateStats(claims);
        filterClaims();
    }

    // SEARCH AND FILTER
    function filterClaims() {

        const searchValue = claimSearch.value.toLowerCase().trim();
        const selectedStatus = claimStatusFilter.value;

        const rows = claimsTableBody.querySelectorAll("tr");

        let visibleCount = 0;

        rows.forEach(function(row) {

            const text = row.textContent.toLowerCase();

            const searchMatch = text.includes(searchValue);

            const statusMatch =
                selectedStatus === "all" ||
                row.dataset.status === selectedStatus;

            const shouldShow = searchMatch && statusMatch;

            row.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });

        noClaimsMessage.hidden = visibleCount !== 0;
    }

    // APPROVE OR REJECT CLAIM
    claimsTableBody.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const row = button.closest("tr");

        if (!row) return;

        const claimId = row.dataset.claimId;
        const action = button.dataset.action;

        const newStatus =
            action === "approve" ? "Approved" : "Rejected";

        const claims = getClaims();

        const claimIndex = claims.findIndex(function(claim) {
            return claim.id === claimId;
        });

        if (claimIndex === -1) {
            alert("Claim not found. Please refresh the page.");
            return;
        }

        const oldStatus = claims[claimIndex].status || "Pending";

        if (oldStatus === newStatus) {
            alert("This claim is already " + newStatus.toLowerCase() + ".");
            return;
        }

        claims[claimIndex].status = newStatus;

        try {

            localStorage.setItem(
                "campusFindClaims",
                JSON.stringify(claims)
            );

            createNotification(claims[claimIndex], newStatus);

            alert(
                claimId + " has been " + newStatus.toLowerCase() +
                ". A notification has been created!"
            );

            displayClaims();

        } catch (error) {

            console.error("Unable to update claim:", error);

            alert("Unable to save the changes. Please try again.");

        }

    });

    // SEARCH EVENTS
    claimSearch.addEventListener("input", filterClaims);

    claimStatusFilter.addEventListener("change", filterClaims);

    // INITIAL LOAD
    displayClaims();

    console.log("CampusFind Admin Claims loaded successfully!");

});