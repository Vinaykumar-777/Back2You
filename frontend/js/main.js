// Temporary sample items for homepage design.
// We will retrieve real items from MongoDB later.

const items = [{
        name: "Student ID Card",
        category: "Documents",
        location: "University Library",
        type: "Lost",
        date: "20 November 2026"
    },
    {
        name: "Black Wireless Headphones",
        category: "Electronics",
        location: "Computer Lab",
        type: "Found",
        date: "21 November 2026"
    },
    {
        name: "Blue Water Bottle",
        category: "Accessories",
        location: "Cafeteria",
        type: "Lost",
        date: "19 November 2026"
    },
    {
        name: "Laptop Bag",
        category: "Bags",
        location: "Main Block",
        type: "Found",
        date: "18 November 2026"
    },
    {
        name: "Scientific Calculator",
        category: "Electronics",
        location: "Classroom",
        type: "Lost",
        date: "17 November 2026"
    },
    {
        name: "Notebook",
        category: "Documents",
        location: "Library",
        type: "Found",
        date: "16 November 2026"
    }
];

// Display items on homepage

function displayItems(data) {

    const itemList = document.getElementById("itemList");
    const noResults = document.getElementById("noResults");

    itemList.innerHTML = "";

    if (data.length === 0) {
        noResults.hidden = false;
        return;
    }

    noResults.hidden = true;

    data.forEach(item => {

        const card = document.createElement("div");

        card.className = "item-card";

        const badgeClass =
            item.type === "Found" ? "item-type found" : "item-type";

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const typeBadge = document.createElement("span");
        typeBadge.className = badgeClass;
        typeBadge.textContent = item.type;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        card.append(
            typeBadge,
            heading,
            category,
            location,
            date
        );

        itemList.appendChild(card);
    });
}

// Search and filter items

function searchItems() {

    const keyword = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const category = document
        .getElementById("categoryFilter")
        .value;

    const type = document
        .getElementById("typeFilter")
        .value;

    const filteredItems = items.filter(item => {

        const matchesKeyword =
            item.name.toLowerCase().includes(keyword) ||
            item.location.toLowerCase().includes(keyword);

        const matchesCategory =
            category === "" || item.category === category;

        const matchesType =
            type === "" || item.type === type;

        return matchesKeyword &&
            matchesCategory &&
            matchesType;
    });

    displayItems(filteredItems);
}

// Display all items when page loads

document.addEventListener("DOMContentLoaded", () => {

    displayItems(items);

    console.log("CampusFind homepage loaded successfully!");

});