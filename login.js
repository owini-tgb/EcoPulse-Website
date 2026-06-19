const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.querySelector(".login-btn");

const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");

// Disable button initially
loginBtn.disabled = true;
loginBtn.style.opacity = "0.5";

// Enable button only if both fields have value
function checkInputs() {
    if (emailInput.value.trim() && passwordInput.value.trim()) {
        loginBtn.disabled = false;
        loginBtn.style.opacity = "1";
    } else {
        loginBtn.disabled = true;
        loginBtn.style.opacity = "0.5";
    }
}

emailInput.addEventListener("input", checkInputs);
passwordInput.addEventListener("input", checkInputs);

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    // clear errors
    emailError.innerText = "";
    passwordError.innerText = "";

    const email = emailInput.value;
    const password = passwordInput.value;

    const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "home.html";
    } else {

        // show error under inputs
        if (data.message.toLowerCase().includes("email")) {
            emailError.innerText = data.message;
        } else {
            passwordError.innerText = data.message;
        }
    }
});