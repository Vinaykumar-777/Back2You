// CAMPUSFIND - STUDENT NOTIFICATIONS

document.addEventListener("DOMContentLoaded", function() {

    const notificationList = document.getElementById("notificationList");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const totalCount = document.getElementById("totalCount");
    const unreadCount = document.getElementById("unreadCount");
    const markAllReadBtn = document.getElementById("markAllReadBtn");
    const emptyMessage = document.getElementById("emptyMessage");

    if (!notificationList || !totalCount || !unreadCount ||
        !markAllReadBtn || !emptyMessage) {
        console.error("Notification HTML elements are missing.");
        return;
    }

    let currentFilter = "all";

    function getNotifications() {
        try {
            const saved = localStorage.getItem("campusFindNotifications");
            const notifications = JSON.parse(saved || "[]");

            return Array.isArray(notifications) ? notifications : [];
        } catch (error) {
            console.error("Unable to load notifications:", error);
            return [];
        }
    }

    function saveNotifications(notifications) {
        localStorage.setItem(
            "campusFindNotifications",
            JSON.stringify(notifications)
        );
    }

    function updateCounts(notifications) {
        totalCount.textContent = notifications.length;

        const unread = notifications.filter(function(notification) {
            return notification.read !== true;
        }).length;

        unreadCount.textContent = unread;
    }

    function filterNotifications() {
        const cards = notificationList.querySelectorAll(".notification-card");
        let visibleCount = 0;

        cards.forEach(function(card) {
            const isUnread = card.dataset.read === "false";

            let show = true;

            if (currentFilter === "unread") {
                show = isUnread;
            } else if (currentFilter === "read") {
                show = !isUnread;
            }

            card.hidden = !show;

            if (show) {
                visibleCount++;
            }
        });

        emptyMessage.hidden = visibleCount !== 0;
    }

    function displayNotifications() {
        const notifications = getNotifications();

        notificationList.innerHTML = "";

        notifications.forEach(function(notification) {
            const card = document.createElement("article");

            const isRead = notification.read === true;

            card.className = isRead ?
                "notification-card read" :
                "notification-card unread";

            card.dataset.id = notification.id;
            card.dataset.read = String(isRead);

            const icon = document.createElement("div");
            icon.className = "notification-icon";
            icon.textContent = notification.icon || "🔔";

            const content = document.createElement("div");
            content.className = "notification-content";

            const heading = document.createElement("h3");
            heading.textContent = notification.title || "Notification";

            const message = document.createElement("p");
            message.textContent = notification.message || "";

            const date = document.createElement("small");
            date.textContent = notification.date || "";

            content.appendChild(heading);
            content.appendChild(message);
            content.appendChild(date);

            const actions = document.createElement("div");
            actions.className = "notification-actions";

            const markReadButton = document.createElement("button");
            markReadButton.className = "mark-read-btn";
            markReadButton.textContent = isRead ? "Read" : "Mark Read";
            markReadButton.disabled = isRead;

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            actions.appendChild(markReadButton);
            actions.appendChild(deleteButton);

            card.appendChild(icon);
            card.appendChild(content);
            card.appendChild(actions);

            notificationList.appendChild(card);
        });

        updateCounts(notifications);
        filterNotifications();
    }

    filterButtons.forEach(function(button) {
        button.addEventListener("click", function() {
            const selectedFilter = button.dataset.filter;

            if (!["all", "unread", "read"].includes(selectedFilter)) {
                return;
            }

            currentFilter = selectedFilter;

            filterButtons.forEach(function(btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            filterNotifications();
        });
    });

    notificationList.addEventListener("click", function(event) {
        const button = event.target.closest("button");

        if (!button) return;

        const card = button.closest(".notification-card");

        if (!card) return;

        const notifications = getNotifications();

        const index = notifications.findIndex(function(notification) {
            return String(notification.id) === String(card.dataset.id);
        });

        if (index === -1) return;

        if (button.classList.contains("mark-read-btn")) {
            notifications[index].read = true;
            saveNotifications(notifications);
            displayNotifications();
        }

        if (button.classList.contains("delete-btn")) {
            notifications.splice(index, 1);
            saveNotifications(notifications);
            displayNotifications();
        }
    });

    markAllReadBtn.addEventListener("click", function() {
        const notifications = getNotifications();

        notifications.forEach(function(notification) {
            notification.read = true;
        });

        saveNotifications(notifications);
        displayNotifications();
    });

    displayNotifications();

    console.log("CampusFind Notifications loaded successfully!");

});