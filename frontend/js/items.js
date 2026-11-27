// BACK2YOU - BROWSE ITEMS

const ITEMS_API_URL = "https://back2you-5fqz.onrender.com/api/items";

document.addEventListener("DOMContentLoaded", function() {

    const itemSearch = document.getElementById("itemSearch");
    const itemFilter = document.getElementById("itemFilter");
    const itemsGrid = document.getElementById("itemsGrid");
    const noItemsMessage = document.getElementById("noItemsMessage");

    if (!itemSearch || !itemFilter || !itemsGrid || !noItemsMessage) {
        console.error("Browse items HTML elements are missing.");
        return;
    }

    let allItems = [];

    // CREATE AN ITEM CARD
    function createItemCard(item) {

        const card = document.createElement("div");

        const type = (item.type || "lost").toLowerCase();

        card.className = "item-card " + type;
        card.dataset.type = type;

        const heading = document.createElement("h3");
        heading.textContent = item.itemName || "Unnamed Item";

        const category = document.createElement("p");
        category.textContent = "Category: " + (item.category || "Other");

        const description = document.createElement("p");
        description.textContent = item.description || "No description available.";

        const location = document.createElement("p");
        location.textContent = "Location: " + (item.location || "Not provided");

        const date = document.createElement("p");

        date.textContent = "Date: " + (
            item.date ?
            new Date(item.date).toLocaleDateString() :
            "Not provided"
        );

        const typeLabel = document.createElement("span");
        typeLabel.className = "item-type";
        typeLabel.textContent = type === "found" ? "Found" : "Lost";

        card.appendChild(typeLabel);
        card.appendChild(heading);
        card.appendChild(category);
        card.appendChild(description);
        card.appendChild(location);
        card.appendChild(date);

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.itemName || "Reported item";
            image.className = "item-image";
            card.appendChild(image);
        }

        const detailsLink = document.createElement("a");
        detailsLink.className = "item-button";
        detailsLink.textContent = "View Details";
        detailsLink.href =
            "item-details.html?id=" + encodeURIComponent(item._id);

        card.appendChild(detailsLink);

        return card;
    }

    // DISPLAY ITEMS
    function displayItems(items) {

        itemsGrid.innerHTML = "";

        if (items.length === 0) {
            noItemsMessage.hidden = false;
            return;
        }

        noItemsMessage.hidden = true;

        items.forEach(function(item) {
            itemsGrid.appendChild(createItemCard(item));
        });

        filterItems();
    }

    // SEARCH AND FILTER
    function filterItems() {

        const searchValue = itemSearch.value.toLowerCase().trim();
        const selectedType = itemFilter.value.toLowerCase();

        const cards = itemsGrid.querySelectorAll(".item-card");

        let visibleCount = 0;

        cards.forEach(function(card) {

            const matchesSearch =
                card.textContent.toLowerCase().includes(searchValue);

            const cardType = card.dataset.type;

            const matchesType =
                selectedType === "all" ||
                selectedType === "" ||
                cardType === selectedType;

            const shouldShow = matchesSearch && matchesType;

            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }
        });

        noItemsMessage.hidden = visibleCount !== 0;
    }

    // LOAD AVAILABLE ITEMS FROM BACKEND
    async function loadItems() {

        itemsGrid.innerHTML = "<p>Loading items...</p>";
        noItemsMessage.hidden = true;

        try {

            const response = await fetch(
                `${ITEMS_API_URL}?status=available`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load items.");
            }

            allItems = Array.isArray(data.items) ? data.items : [];

            displayItems(allItems);

            console.log("Back2You items loaded successfully!");

        } catch (error) {

            console.error("Error loading items:", error);

            itemsGrid.innerHTML = "";

            noItemsMessage.hidden = false;
            noItemsMessage.textContent =
                error.message || "Unable to connect to the server.";
        }
    }

    // SEARCH EVENTS
    itemSearch.addEventListener("input", filterItems);
    itemFilter.addEventListener("change", filterItems);

    // INITIAL LOAD
    loadItems();

});