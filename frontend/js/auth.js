const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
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

        let users = [];

        try {
            users = JSON.parse(localStorage.getItem("campusFindUsers")) || [];
        } catch (error) {
            message.textContent = "Unable to read saved accounts. Please contact the administrator.";
            message.style.color = "red";
            return;
        }

        const existingUser = users.find(function(user) {
            return user.email === email || user.studentId === studentId;
        });

        if (existingUser) {
            message.textContent = "An account with this email or Student ID already exists.";
            message.style.color = "red";
            return;
        }

        users.push({
            name: name,
            studentId: studentId,
            email: email,
            password: password
        });

        localStorage.setItem("campusFindUsers", JSON.stringify(users));

        message.textContent = "Registration successful! You can now log in.";
        message.style.color = "green";

        registerForm.reset();
    });
}