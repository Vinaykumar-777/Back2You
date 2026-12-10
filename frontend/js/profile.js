// BACK2YOU - STUDENT PROFILE

const PROFILE_API_URL =
    "https://back2you-5fqz.onrender.com/api/profile";

document.addEventListener("DOMContentLoaded", function() {

    const editBtn = document.getElementById("editBtn");
    const saveBtn = document.getElementById("saveBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    const profileName = document.getElementById("profileName");
    const profileMessage = document.getElementById("profileMessage");
    const avatarText = document.querySelector(".profile-avatar span");

    const fields = ["name", "studentId", "email"];

    const token = localStorage.getItem("campusFindToken");

    let originalValues = {};

    if (!editBtn || !saveBtn || !cancelBtn ||
        !profileName || !profileMessage || !avatarText) {

        console.error("Profile HTML elements are missing.");
        return;
    }

    function showMessage(message, type = "error") {
        profileMessage.textContent = message;
        profileMessage.style.color =
            type === "success" ? "green" : "red";
    }

    function updateProfileDisplay() {
        const name = document.getElementById("name").value.trim();

        profileName.textContent = name || "Student";
        avatarText.textContent = name ?
            name.charAt(0).toUpperCase() :
            "S";
    }

    function setEditMode(enabled) {
        fields.forEach(function(id) {
            const field = document.getElementById(id);
            if (field) field.disabled = !enabled;
        });

        editBtn.hidden = enabled;
        saveBtn.hidden = !enabled;
        cancelBtn.hidden = !enabled;
    }

    async function loadProfile() {

        if (!token) {
            showMessage("Please log in to view your profile.");
            return;
        }

        try {
            const response = await fetch(PROFILE_API_URL, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success || !data.user) {
                throw new Error(data.message || "Unable to load profile.");
            }

            fields.forEach(function(id) {
                const field = document.getElementById(id);
                if (field) {
                    field.value = data.user[id] || "";
                }
            });

            originalValues = {};
            fields.forEach(function(id) {
                originalValues[id] =
                    document.getElementById(id).value;
            });

            updateProfileDisplay();
            setEditMode(false);

        } catch (error) {
            console.error("Profile loading error:", error);
            showMessage(error.message);
        }
    }

    editBtn.addEventListener("click", function() {

        originalValues = {};

        fields.forEach(function(id) {
            originalValues[id] =
                document.getElementById(id).value;
        });

        setEditMode(true);
        profileMessage.textContent = "";
    });

    saveBtn.addEventListener("click", async function() {

        const name = document.getElementById("name").value.trim();
        const studentId =
            document.getElementById("studentId").value.trim();
        const email =
            document.getElementById("email").value.trim().toLowerCase();

        if (!name || !studentId || !email) {
            showMessage("Please fill in all required fields.");
            return;
        }

        if (name.length < 3) {
            showMessage("Name must contain at least 3 characters.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }

        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";

        try {
            const response = await fetch(PROFILE_API_URL, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    name,
                    studentId,
                    email
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update profile.");
            }

            fields.forEach(function(id) {
                document.getElementById(id).value = data.user[id] || "";
            });

            originalValues = {};
            fields.forEach(function(id) {
                originalValues[id] =
                    document.getElementById(id).value;
            });

            updateProfileDisplay();
            setEditMode(false);
            showMessage("Profile updated successfully!", "success");

        } catch (error) {
            console.error("Profile update error:", error);
            showMessage(error.message);
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = "Save Changes";
        }
    });

    cancelBtn.addEventListener("click", function() {

        fields.forEach(function(id) {
            document.getElementById(id).value =
                originalValues[id] || "";
        });

        updateProfileDisplay();
        setEditMode(false);
        profileMessage.textContent = "";
    });

    loadProfile();

});