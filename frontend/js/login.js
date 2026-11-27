const API_URL = "https://back2you-5fqz.onrender.com/api/auth";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        if (!email || !password) {
            message.hidden = false;
            message.textContent = "Please enter your email and password.";
            message.style.color = "red";
            return;
        }

        message.hidden = false;
        message.textContent = "Logging in...";
        message.style.color = "blue";

        try {
            const response = await fetch(`${API_URL}/login`, {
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
                throw new Error(data.message || "Invalid email or password.");
            }

            // Save authentication token
            localStorage.setItem("campusFindToken", data.token);

            // Save logged-in student details
            localStorage.setItem(
                "campusFindCurrentUser",
                JSON.stringify(data.user)
            );

            message.textContent = "Login successful!";
            message.style.color = "green";

            window.location.href = "dashboard.html";

        } catch (error) {
            message.hidden = false;
            message.textContent = error.message || "Unable to connect to server.";
            message.style.color = "red";
        }
    });
}