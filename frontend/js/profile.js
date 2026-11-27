// CAMPUSFIND - STUDENT PROFILE

document.addEventListener("DOMContentLoaded", function() {

    const editBtn = document.getElementById("editBtn");
    const saveBtn = document.getElementById("saveBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    const profileName = document.getElementById("profileName");
    const profileMessage = document.getElementById("profileMessage");

    const avatarText = document.querySelector(".profile-avatar span");

    const fields = ["name", "email", "phone"];

    const STORAGE_KEY = "campusFindProfile";

    if (!editBtn || !saveBtn || !cancelBtn ||
        !profileName || !profileMessage || !avatarText) {

        console.error("Profile HTML elements are missing.");
        return;
    }

    let originalValues = {};

    // LOAD SAVED PROFILE
    function loadProfile() {

        let savedProfile = null;

        try {

            savedProfile = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

        } catch (error) {

            console.error("Unable to load profile:", error);

        }

        fields.forEach(function(id) {

            const field = document.getElementById(id);

            if (!field) return;

            if (savedProfile && savedProfile[id] !== undefined) {
                field.value = savedProfile[id];
            }

            field.disabled = true;

        });

        updateProfileDisplay();

    }

    // UPDATE PROFILE NAME AND AVATAR
    function updateProfileDisplay() {

        const name = document.getElementById("name").value.trim();

        profileName.textContent = name || "Student";

        avatarText.textContent = name ?
            name.charAt(0).toUpperCase() :
            "S";

    }

    // SHOW EDIT MODE
    editBtn.addEventListener("click", function() {

        originalValues = {};

        fields.forEach(function(id) {

            const field = document.getElementById(id);

            originalValues[id] = field.value;

            field.disabled = false;

        });

        editBtn.hidden = true;
        saveBtn.hidden = false;
        cancelBtn.hidden = false;

        profileMessage.textContent = "";

    });

    // SAVE PROFILE
    saveBtn.addEventListener("click", function() {

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();

        if (!name || !email || !phone) {

            profileMessage.textContent =
                "Please fill in all editable fields.";

            return;

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            profileMessage.textContent =
                "Please enter a valid email address.";

            return;

        }

        if (!/^[0-9]{10}$/.test(phone)) {

            profileMessage.textContent =
                "Please enter a valid 10-digit phone number.";

            return;

        }

        const profile = {
            name: name,
            email: email,
            phone: phone
        };

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(profile)
            );

        } catch (error) {

            console.error("Unable to save profile:", error);

            profileMessage.textContent =
                "Unable to save profile. Please try again.";

            return;

        }

        fields.forEach(function(id) {

            document.getElementById(id).disabled = true;

        });

        updateProfileDisplay();

        editBtn.hidden = false;
        saveBtn.hidden = true;
        cancelBtn.hidden = true;

        profileMessage.textContent =
            "Profile updated successfully!";

    });

    // CANCEL EDITING
    cancelBtn.addEventListener("click", function() {

        fields.forEach(function(id) {

            const field = document.getElementById(id);

            field.value = originalValues[id];
            field.disabled = true;

        });

        updateProfileDisplay();

        editBtn.hidden = false;
        saveBtn.hidden = true;
        cancelBtn.hidden = true;

        profileMessage.textContent = "";

    });

    // INITIAL LOAD
    loadProfile();

    console.log("CampusFind Profile loaded successfully!");

});