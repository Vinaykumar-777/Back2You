// BACK2YOU - LOGOUT

document.addEventListener("DOMContentLoaded", function() {

    const logoutLinks = document.querySelectorAll(
        'a[href="login.html"], a[href="admin-login.html"]'
    );

    logoutLinks.forEach(function(link) {

        link.addEventListener("click", function() {

            localStorage.removeItem("campusFindToken");
            localStorage.removeItem("campusFindCurrentUser");

        });

    });

});