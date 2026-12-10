// BACK2YOU - ADMIN CLAIM MANAGEMENT

const ADMIN_CLAIMS_API_URL =
    "https://back2you-5fqz.onrender.com/api/claims";

document.addEventListener("DOMContentLoaded", function() {

            const claimsTableBody = document.getElementById("claimsTableBody");
            const claimSearch = document.getElementById("claimSearch");
            const claimStatusFilter = document.getElementById("claimStatusFilter");
            const noClaimsMessage = document.getElementById("noClaimsMessage");

            const totalClaims = document.getElementById("totalClaims");
            const pendingClaims = document.getElementById("pendingClaims");
            const approvedClaims = document.getElementById("approvedClaims");
            const rejectedClaims = document.getElementById("rejectedClaims");

            const token = localStorage.getItem("campusFindToken");

            if (!claimsTableBody || !claimSearch || !claimStatusFilter ||
                !noClaimsMessage || !totalClaims || !pendingClaims ||
                !approvedClaims || !rejectedClaims) {
                console.error("Back2You admin claims HTML elements are missing.");
                return;
            }

            let allClaims = [];

            function escapeHTML(value) {
                return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function(char) {
                    return {
                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#39;"
                    }[char];
                });
            }

            function formatDate(dateValue) {
                if (!dateValue) return "N/A";

                const date = new Date(dateValue);

                return isNaN(date.getTime()) ?
                    "N/A" :
                    date.toLocaleDateString("en-IN");
            }

            function updateStats(claims) {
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
                    noClaimsMessage.hidden = false;
                    return;
                }

                noClaimsMessage.hidden = true;

                claims.forEach(function(claim) {
                            const item = claim.item || {};
                            const row = document.createElement("tr");
                            const status = claim.status || "pending";

                            row.innerHTML = `
                <td>${escapeHTML(item.itemName || "N/A")}</td>
                <td>${escapeHTML(claim.studentName || "N/A")}</td>
                <td>${escapeHTML(claim.studentId || "N/A")}</td>
                <td>${escapeHTML(claim.studentEmail || "N/A")}</td>
                <td>${escapeHTML(claim.ownershipProof || "N/A")}</td>
                <td>${escapeHTML(formatDate(claim.createdAt))}</td>
                <td>${escapeHTML(status)}</td>
                <td>
                    ${
                        status === "pending"
                            ? `
                                <button type="button"
                                    class="approve-claim-btn"
                                    data-id="${escapeHTML(claim._id)}">
                                    Approve
                                </button>
                                <button type="button"
                                    class="reject-claim-btn"
                                    data-id="${escapeHTML(claim._id)}">
                                    Reject
                                </button>
                            `
                            : "Reviewed"
                    }
                </td>
            `;

            claimsTableBody.appendChild(row);
        });
    }

    function filterClaims() {
        const searchValue = claimSearch.value.trim().toLowerCase();
        const selectedStatus = claimStatusFilter.value;

        const filteredClaims = allClaims.filter(function(claim) {
            const item = claim.item || {};

            const matchesSearch =
                (claim.studentName || "").toLowerCase().includes(searchValue) ||
                (claim.studentId || "").toLowerCase().includes(searchValue) ||
                (claim.studentEmail || "").toLowerCase().includes(searchValue) ||
                (item.itemName || "").toLowerCase().includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                claim.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        displayClaims(filteredClaims);
    }

    async function loadClaims() {
        try {
            claimsTableBody.innerHTML =
                '<tr><td colspan="8">Loading claims...</td></tr>';

            noClaimsMessage.hidden = true;

            const response = await fetch(ADMIN_CLAIMS_API_URL, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load claims.");
            }

            allClaims = Array.isArray(data.claims) ? data.claims : [];

            updateStats(allClaims);
            filterClaims();

        } catch (error) {
            console.error("Admin claims error:", error);

            claimsTableBody.innerHTML =
                '<tr><td colspan="8">Unable to load claims.</td></tr>';

            noClaimsMessage.textContent = error.message;
            noClaimsMessage.hidden = false;
        }
    }

    async function reviewClaim(claimId, status) {
        const action = status === "approved" ? "approve" : "reject";

        if (!confirm(`Are you sure you want to ${action} this claim?`)) {
            return;
        }

        try {
            const response = await fetch(
                `${ADMIN_CLAIMS_API_URL}/${encodeURIComponent(claimId)}/review`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to review claim.");
            }

            alert(data.message);
            await loadClaims();

        } catch (error) {
            console.error("Claim review error:", error);
            alert(error.message || "Unable to connect to server.");
        }
    }

    claimsTableBody.addEventListener("click", function(event) {
        const approveButton = event.target.closest(".approve-claim-btn");
        const rejectButton = event.target.closest(".reject-claim-btn");

        if (approveButton) {
            reviewClaim(approveButton.dataset.id, "approved");
        }

        if (rejectButton) {
            reviewClaim(rejectButton.dataset.id, "rejected");
        }
    });

    claimSearch.addEventListener("input", filterClaims);
    claimStatusFilter.addEventListener("change", filterClaims);

    if (!token) {
        claimsTableBody.innerHTML =
            '<tr><td colspan="8">Please log in as administrator.</td></tr>';
        return;
    }

    loadClaims();
});