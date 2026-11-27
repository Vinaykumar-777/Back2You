// CAMPUSFIND - BROWSE ITEMS

document.addEventListener("DOMContentLoaded", function() {

    const itemSearch = document.getElementById("itemSearch");
    const itemFilter = document.getElementById("itemFilter");
    const itemsGrid = document.getElementById("itemsGrid");
    const noItemsMessage = document.getElementById("noItemsMessage");

    if (!itemSearch || !itemFilter || !itemsGrid || !noItemsMessage) {
        console.error("Browse items HTML elements are missing.");
        return;
    }

    // LOAD APPROVED STUDENT-REPORTED ITEMS
    function getApprovedItems() {
        try {
            const items = JSON.parse(
                localStorage.getItem("campusFindItems") || "[]"
            );

            if (!Array.isArray(items)) return [];

            return items.filter(function(item) {
                return item.status === "Approved";
            });

        } catch (error) {
            console.error("Unable to load items:", error);
            return [];
        }
    }

    // CREATE A DYNAMIC ITEM CARD
    function createItemCard(item) {

        const card = document.createElement("div");

        const type = (item.type || "Lost").toLowerCase();

        card.className = "item-card " + type;
        card.dataset.type = type;

        const heading = document.createElement("h3");
        heading.textContent = item.name || "Unnamed Item";

        const category = document.createElement("p");
        category.textContent = "Category: " + (item.category || "Other");

        const description = document.createElement("p");
        description.textContent = item.description || "No description available.";

        const location = document.createElement("p");
        location.textContent = "Location: " + (item.location || "Not provided");

        const date = document.createElement("p");
        date.textContent = "Date: " + (item.date || "Not provided");

        const typeLabel = document.createElement("span");
        typeLabel.className = "item-type";
        typeLabel.textContent = type === "found" ? "Found" : "Lost";

        const detailsLink = document.createElement("a");
        detailsLink.className = "item-button";
        detailsLink.textContent = "View Details";
        detailsLink.href =
            "item-details.html?id=" + encodeURIComponent(item.id);

        card.appendChild(typeLabel);
        card.appendChild(heading);
        card.appendChild(category);
        card.appendChild(description);
        card.appendChild(location);
        card.appendChild(date);
        card.appendChild(detailsLink);

        return card;
    }

    // DISPLAY APPROVED ITEMS
    function displayApprovedItems() {

        document.querySelectorAll(".dynamic-item-card").forEach(
            function(card) {
                card.remove();
            }
        );

        const approvedItems = getApprovedItems();

        approvedItems.forEach(function(item) {

            const card = createItemCard(item);
            card.classList.add("dynamic-item-card");

            itemsGrid.appendChild(card);

        });

        filterItems();
    }

    // SEARCH AND FILTER
    function filterItems() {

        const searchValue = itemSearch.value.toLowerCase().trim();
        const selectedType = itemFilter.value;

        const cards = itemsGrid.querySelectorAll(".item-card");

        let visibleCount = 0;

        cards.forEach(function(card) {

            const cardText = card.textContent.toLowerCase();

            const matchesSearch = cardText.includes(searchValue);

            const cardType = card.dataset.type ||
                (card.classList.contains("found") ? "found" : "lost");

            const matchesType =
                selectedType === "all" ||
                cardType === selectedType;

            const shouldShow = matchesSearch && matchesType;

            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }

        });

        noItemsMessage.hidden = visibleCount !== 0;
    }

    // SEARCH EVENTS
    itemSearch.addEventListener("input", filterItems);

    itemFilter.addEventListener("change", filterItems);

    // INITIAL DISPLAY
    displayApprovedItems();

    console.log("CampusFind Browse Items loaded successfully!");

});