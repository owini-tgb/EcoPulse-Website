const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");
const registerBtn = document.getElementById("registerBtn");

registerBtn.disabled = true;
registerBtn.style.opacity = "0.5";

// Enable button only if all fields filled + passwords match
function checkInputs() {

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const confirm = confirmInput.value.trim();

    if (email && password && confirm && password === confirm) {
        registerBtn.disabled = false;
        registerBtn.style.opacity = "1";
    } else {
        registerBtn.disabled = true;
        registerBtn.style.opacity = "0.5";
    }
}

emailInput.addEventListener("input", checkInputs);
passwordInput.addEventListener("input", checkInputs);
confirmInput.addEventListener("input", checkInputs);

document.getElementById("registerForm").addEventListener("submit", async (e) => {

    e.preventDefault();

    const fullname = document.getElementById("fullname")?.value || "";
    const email = emailInput.value;
    const password = passwordInput.value;

    const response = await fetch("http://localhost:3000/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            fullname,
            email,
            password
        })
    });

    const data = await response.json();

    if (data.success) {
        alert("Registration successful!");
        window.location.href = "login.html";
    } else {
        alert(data.message);
    }
});