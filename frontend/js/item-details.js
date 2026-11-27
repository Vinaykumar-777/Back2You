// CAMPUSFIND - DYNAMIC ITEM DETAILS

document.addEventListener("DOMContentLoaded", function() {

    const detailsCard = document.getElementById("detailsCard");
    const detailsError = document.getElementById("detailsError");

    // SAMPLE ITEMS
    const sampleItems = {
        "sample-wallet": {
            name: "Black Wallet",
            type: "Lost",
            category: "Personal Belongings",
            description: "A black leather wallet was reported missing. It contains a college identification card and some personal cards.",
            location: "College Library",
            date: "21 Nov 2026",
            status: "Reported"
        },

        "sample-bottle": {
            name: "Blue Water Bottle",
            type: "Found",
            category: "Accessories",
            description: "Blue reusable water bottle with a sticker.",
            location: "Block A",
            date: "20 Nov 2026",
            status: "Reported"
        },

        "sample-headphones": {
            name: "Wireless Headphones",
            type: "Lost",
            category: "Electronics",
            description: "Black wireless headphones with a carrying case.",
            location: "Canteen",
            date: "19 Nov 2026",
            status: "Reported"
        },

        "sample-idcard": {
            name: "Student ID Card",
            type: "Found",
            category: "Documents",
            description: "Student identification card found on campus.",
            location: "Cafeteria",
            date: "18 Nov 2026",
            status: "Reported"
        },

        "sample-keys": {
            name: "Set of Keys",
            type: "Lost",
            category: "Personal Belongings",
            description: "Three keys attached to a small keychain.",
            location: "Parking Area",
            date: "17 Nov 2026",
            status: "Reported"
        },

        "sample-notebook": {
            name: "Blue Notebook",
            type: "Found",
            category: "Books and Stationery",
            description: "Blue notebook containing handwritten notes.",
            location: "Classroom B",
            date: "16 Nov 2026",
            status: "Reported"
        }
    };

    // GET ITEM ID FROM URL
    const urlParams = new URLSearchParams(window.location.search);
    const itemId = urlParams.get("id");

    if (!itemId) {
        showError();
        return;
    }

    // FIND ITEM IN SAMPLE ITEMS OR LOCAL STORAGE
    let selectedItem = sampleItems[itemId];

    if (!selectedItem) {

        try {
            const reports = JSON.parse(
                localStorage.getItem("campusFindItems") || "[]"
            );

            selectedItem = reports.find(function(item) {
                return item.id === itemId;
            });

        } catch (error) {
            console.error("Unable to load item details:", error);
        }

    }

    if (!selectedItem) {
        showError();
        return;
    }

    // DISPLAY ITEM INFORMATION
    document.getElementById("detailsName").textContent =
        selectedItem.name || "Unnamed Item";

    document.getElementById("detailsType").textContent =
        (selectedItem.type || "Item").toUpperCase() + " ITEM";

    document.getElementById("detailsDescription").textContent =
        selectedItem.description || "No description available.";

    document.getElementById("detailsCategory").textContent =
        selectedItem.category || "-";

    document.getElementById("detailsItemType").textContent =
        selectedItem.type || "-";

    document.getElementById("detailsLocation").textContent =
        selectedItem.location || "-";

    document.getElementById("detailsDate").textContent =
        formatDate(selectedItem.date || selectedItem.dateReported);

    document.getElementById("detailsStatus").textContent =
        selectedItem.status || "Reported";

    // UPDATE LOST / FOUND BADGE
    const typeBadge = document.getElementById("detailsType");

    typeBadge.className =
        selectedItem.type === "Found" ? "details-found" : "details-lost";

    // UPDATE IMAGE PLACEHOLDER
    document.getElementById("detailsPlaceholder")
        .querySelector("span").textContent =
        (selectedItem.name || "ITEM").toUpperCase();

    // SEND ITEM ID TO CLAIM PAGE
    document.getElementById("claimItemButton").href =
        "claim.html?itemId=" + encodeURIComponent(itemId);

    console.log("Item details loaded:", selectedItem);

    // SHOW ERROR IF ITEM DOES NOT EXIST
    function showError() {
        detailsCard.hidden = true;
        detailsError.hidden = false;
        console.error("Requested item was not found.");
    }

    // FORMAT DATE
    function formatDate(dateValue) {

        if (!dateValue) {
            return "-";
        }

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

});