// BACK2YOU - STUDENT NOTIFICATIONS

const NOTIFICATIONS_API_URL =
    "https://back2you-5fqz.onrender.com/api/notifications";

document.addEventListener("DOMContentLoaded", function() {

    const notificationList = document.getElementById("notificationList");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const totalCount = document.getElementById("totalCount");
    const unreadCount = document.getElementById("unreadCount");
    const markAllReadBtn = document.getElementById("markAllReadBtn");
    const emptyMessage = document.getElementById("emptyMessage");

    const token = localStorage.getItem("campusFindToken");

    let allNotifications = [];
    let currentFilter = "all";

    function showMessage(message) {
        notificationList.innerHTML = "";
        const paragraph = document.createElement("p");
        paragraph.textContent = message;
        notificationList.appendChild(paragraph);
    }

    function formatDate(dateValue) {
        if (!dateValue) return "";

        const date = new Date(dateValue);

        return isNaN(date.getTime()) ?
            "" :
            date.toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });
    }

    function getIcon(type) {
        const icons = {
            claim_approved: "✅",
            claim_rejected: "❌",
            item_update: "📢",
            general: "🔔"
        };

        return icons[type] || "🔔";
    }

    function updateCounts() {
        totalCount.textContent = allNotifications.length;

        unreadCount.textContent = allNotifications.filter(
            notification => !notification.isRead
        ).length;
    }

    function displayNotifications() {
        notificationList.innerHTML = "";

        const filteredNotifications = allNotifications.filter(
            function(notification) {
                if (currentFilter === "unread") {
                    return !notification.isRead;
                }

                if (currentFilter === "read") {
                    return notification.isRead;
                }

                return true;
            }
        );

        if (filteredNotifications.length === 0) {
            emptyMessage.hidden = false;
        } else {
            emptyMessage.hidden = true;
        }

        filteredNotifications.forEach(function(notification) {

            const card = document.createElement("article");

            card.className = notification.isRead ?
                "notification-card read" :
                "notification-card unread";

            card.dataset.id = notification._id;

            const icon = document.createElement("div");
            icon.className = "notification-icon";
            icon.textContent = getIcon(notification.type);

            const content = document.createElement("div");
            content.className = "notification-content";

            const heading = document.createElement("h3");
            heading.textContent = notification.title || "Notification";

            const message = document.createElement("p");
            message.textContent = notification.message || "";

            const date = document.createElement("small");
            date.textContent = formatDate(notification.createdAt);

            content.appendChild(heading);
            content.appendChild(message);
            content.appendChild(date);

            const actions = document.createElement("div");
            actions.className = "notification-actions";

            const markReadButton = document.createElement("button");
            markReadButton.type = "button";
            markReadButton.className = "mark-read-btn";
            markReadButton.textContent = notification.isRead ?
                "Read" :
                "Mark Read";
            markReadButton.disabled = notification.isRead;

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            actions.appendChild(markReadButton);
            actions.appendChild(deleteButton);

            card.appendChild(icon);
            card.appendChild(content);
            card.appendChild(actions);

            notificationList.appendChild(card);
        });

        updateCounts();
    }

    async function loadNotifications() {
        if (!token) {
            showMessage("Please log in to view your notifications.");
            return;
        }

        try {
            const response = await fetch(NOTIFICATIONS_API_URL, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load notifications."
                );
            }

            allNotifications = Array.isArray(data.notifications) ?
                data.notifications :
                [];

            displayNotifications();

        } catch (error) {
            console.error("Notification loading error:", error);
            showMessage(error.message);
        }
    }

    async function performAction(url, method, notificationId = null) {
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Notification action failed."
                );
            }

            await loadNotifications();

        } catch (error) {
            console.error("Notification action error:", error);
            alert(error.message);
        }
    }

    filterButtons.forEach(function(button) {
        button.addEventListener("click", function() {

            const selectedFilter = button.dataset.filter;

            if (!["all", "unread", "read"].includes(selectedFilter)) {
                return;
            }

            currentFilter = selectedFilter;

            filterButtons.forEach(function(filterButton) {
                filterButton.classList.remove("active");
            });

            button.classList.add("active");

            displayNotifications();
        });
    });

    notificationList.addEventListener("click", function(event) {

        const button = event.target.closest("button");
        if (!button) return;

        const card = button.closest(".notification-card");
        if (!card) return;

        const notificationId = card.dataset.id;

        if (button.classList.contains("mark-read-btn")) {
            performAction(
                `${NOTIFICATIONS_API_URL}/${encodeURIComponent(notificationId)}/read`,
                "PATCH"
            );
        }

        if (button.classList.contains("delete-btn")) {
            if (confirm("Are you sure you want to delete this notification?")) {
                performAction(
                    `${NOTIFICATIONS_API_URL}/${encodeURIComponent(notificationId)}`,
                    "DELETE"
                );
            }
        }
    });

    markAllReadBtn.addEventListener("click", function() {
        performAction(
            `${NOTIFICATIONS_API_URL}/read-all`,
            "PATCH"
        );
    });

    loadNotifications();

});