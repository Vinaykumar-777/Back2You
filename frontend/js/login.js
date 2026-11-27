const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        let users = [];

        try {
            users = JSON.parse(localStorage.getItem("campusFindUsers")) || [];
        } catch (error) {
            message.hidden = false;
            message.textContent = "Unable to read saved accounts. Please try again.";
            message.style.color = "red";
            return;
        }

        const user = users.find(function(account) {
            return account.email === email && account.password === password;
        });

        if (!user) {
            message.hidden = false;
            message.textContent = "Invalid email or password. Please register first.";
            message.style.color = "red";
            return;
        }

        localStorage.setItem("campusFindCurrentUser", JSON.stringify({
            name: user.name,
            studentId: user.studentId,
            email: user.email
        }));

        window.location.href = "dashboard.html";
    });
}