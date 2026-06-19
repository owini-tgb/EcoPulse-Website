document.getElementById("logoutLink").addEventListener("click", (e) => {

    e.preventDefault();

    // Remove JWT token
    localStorage.removeItem("token");

    // Optional cleanup
    localStorage.removeItem("userEmail");

    // Redirect to login page
    window.location.href = "login.html";
});