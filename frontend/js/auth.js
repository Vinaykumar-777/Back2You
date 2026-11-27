const API_URL = "https://back2you-5fqz.onrender.com/api/auth";

// STUDENT REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const studentId = document.getElementById("studentId").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (!name || !studentId || !email || !password || !confirmPassword) {
            message.textContent = "Please fill in all fields.";
            message.style.color = "red";
            return;
        }

        if (name.length < 3) {
            message.textContent = "Name must contain at least 3 characters.";
            message.style.color = "red";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            message.style.color = "red";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "red";
            return;
        }

        message.textContent = "Registering...";
        message.style.color = "blue";

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    studentId,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            message.textContent = data.message;
            message.style.color = "green";

            registerForm.reset();

        } catch (error) {
            message.textContent = error.message || "Unable to connect to server.";
            message.style.color = "red";
        }
    });
}