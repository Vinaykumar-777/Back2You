// CAMPUSFIND - ADMIN LOGIN DEMO

const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");

adminLoginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    // Demonstration credentials only.
    // Real authentication will be implemented in the backend.

    if (
        email === "admin@campusfind.test" &&
        password === "Admin123!"
    ) {
        window.location.href = "admin-dashboard.html";
    } else {
        adminLoginMessage.textContent =
            "Invalid demo admin email or password.";

        adminLoginMessage.hidden = false;
    }

});