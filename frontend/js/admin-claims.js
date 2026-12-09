document.addEventListener("DOMContentLoaded", function() {

    const claimsTableBody = document.getElementById("claimsTableBody");
    const claimSearch = document.getElementById("claimSearch");
    const claimStatusFilter = document.getElementById("claimStatusFilter");
    const noClaimsMessage = document.getElementById("noClaimsMessage");

    const totalClaims = document.getElementById("totalClaims");
    const pendingClaims = document.getElementById("pendingClaims");
    const approvedClaims = document.getElementById("approvedClaims");
    const rejectedClaims = document.getElementById("rejectedClaims");

    if (!claimsTableBody ||
        !claimSearch ||
        !claimStatusFilter ||
        !noClaimsMessage ||
        !totalClaims ||
        !pendingClaims ||
        !approvedClaims ||
        !rejectedClaims
    ) {
        console.error("Back2You admin claims HTML elements are missing.");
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
                    "Claim Approved!" :
                    "Claim Rejected",
                message: newStatus === "Approved" ?
                    "Your claim for " + claim.itemName + " has been approved." :
                    "Your claim for " + claim.itemName + " has been rejected.",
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

    // Remaining functions go here.

});