// BACK2YOU - ADMIN LOGIN

const ADMIN_LOGIN_API_URL =
    "https://back2you-5fqz.onrender.com/api/auth/login";

document.addEventListener("DOMContentLoaded", function() {

    const adminLoginForm =
        document.getElementById("adminLoginForm");

    const adminLoginMessage =
        document.getElementById("adminLoginMessage");

    if (!adminLoginForm || !adminLoginMessage) {
        console.error("Admin login elements not found.");
        return;
    }

    function showMessage(message, type) {
        adminLoginMessage.textContent = message;
        adminLoginMessage.hidden = false;

        adminLoginMessage.style.color =
            type === "error" ? "red" :
            type === "success" ? "green" : "blue";
    }

    adminLoginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email =
            document.getElementById("adminEmail").value.trim().toLowerCase();

        const password =
            document.getElementById("adminPassword").value;

        if (!email || !password) {
            showMessage("Please enter email and password.", "error");
            return;
        }

        const submitButton =
            adminLoginForm.querySelector('button[type="submit"]');

        submitButton.disabled = true;

        showMessage("Verifying administrator credentials...", "loading");

        try {

            const response = await fetch(ADMIN_LOGIN_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Invalid email or password."
                );
            }

            if (!data.user || data.user.role !== "admin") {
                throw new Error(
                    "Access denied. This account is not an administrator."
                );
            }

            localStorage.setItem("campusFindToken", data.token);

            localStorage.setItem(
                "campusFindCurrentUser",
                JSON.stringify(data.user)
            );

            showMessage("Admin login successful!", "success");

            window.location.href = "admin-dashboard.html";

        } catch (error) {

            console.error("Admin login error:", error);

            showMessage(
                error.message || "Unable to connect to server.",
                "error"
            );

        } finally {

            submitButton.disabled = false;

        }

    });

});