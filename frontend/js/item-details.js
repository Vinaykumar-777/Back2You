const ITEM_DETAILS_API_URL = "https://back2you-5fqz.onrender.com/api/items";

// BACK2YOU - DYNAMIC ITEM DETAILS

document.addEventListener("DOMContentLoaded", function() {

    const detailsCard = document.getElementById("detailsCard");
    const detailsError = document.getElementById("detailsError");

    if (!detailsCard || !detailsError) {
        console.error("Item details HTML elements are missing.");
        return;
    }

    // SHOW ERROR
    function showError(message) {

        detailsCard.hidden = true;
        detailsError.hidden = false;

        detailsError.textContent =
            message || "Unable to find this item.";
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

    // GET ITEM ID FROM URL
    const urlParams = new URLSearchParams(window.location.search);
    const itemId = urlParams.get("id");

    if (!itemId) {
        showError("No item ID was provided.");
        return;
    }

    // LOAD ITEM DETAILS FROM BACKEND
    async function loadItemDetails() {

        try {

            const response = await fetch(
                `${ITEM_DETAILS_API_URL}/${encodeURIComponent(itemId)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load item details.");
            }

            const selectedItem = data.item;

            if (!selectedItem) {
                throw new Error("Item not found.");
            }

            // DISPLAY ITEM INFORMATION
            document.getElementById("detailsName").textContent =
                selectedItem.itemName || "Unnamed Item";

            document.getElementById("detailsType").textContent =
                (selectedItem.type || "item").toUpperCase() + " ITEM";

            document.getElementById("detailsDescription").textContent =
                selectedItem.description || "No description available.";

            document.getElementById("detailsCategory").textContent =
                selectedItem.category || "-";

            document.getElementById("detailsItemType").textContent =
                selectedItem.type || "-";

            document.getElementById("detailsLocation").textContent =
                selectedItem.location || "-";

            document.getElementById("detailsDate").textContent =
                formatDate(selectedItem.date);

            document.getElementById("detailsStatus").textContent =
                selectedItem.status || "available";

            // UPDATE LOST / FOUND BADGE
            const typeBadge = document.getElementById("detailsType");

            typeBadge.className =
                selectedItem.type === "found" ?
                "details-found" :
                "details-lost";

            // DISPLAY ITEM IMAGE OR PLACEHOLDER
            const placeholder = document.getElementById("detailsPlaceholder");

            if (placeholder) {

                const existingImage = placeholder.querySelector("img");

                if (selectedItem.image) {

                    if (existingImage) {
                        existingImage.src = selectedItem.image;
                    } else {
                        placeholder.innerHTML = "";

                        const image = document.createElement("img");
                        image.src = selectedItem.image;
                        image.alt = selectedItem.itemName || "Reported item";
                        image.style.maxWidth = "100%";

                        placeholder.appendChild(image);
                    }

                } else if (placeholder.querySelector("span")) {

                    placeholder.querySelector("span").textContent =
                        (selectedItem.itemName || "ITEM").toUpperCase();

                }
            }

            // SEND ITEM ID TO CLAIM PAGE
            const claimButton = document.getElementById("claimItemButton");

            if (claimButton) {
                claimButton.href =
                    "claim.html?itemId=" + encodeURIComponent(itemId);

                // A claim is relevant only while the item is available.
                claimButton.hidden = selectedItem.status !== "available";
            }

            detailsCard.hidden = false;
            detailsError.hidden = true;

            console.log("Back2You item details loaded:", selectedItem);

        } catch (error) {

            console.error("Error loading item details:", error);

            showError(
                error.message || "Unable to connect to the server."
            );
        }
    }

    loadItemDetails();

});