document.getElementById("logoutLink").addEventListener("click", (e) => {

    e.preventDefault();

    
    localStorage.removeItem("token");

    
    localStorage.removeItem("userEmail");

    
    window.location.href = "login.html";
});