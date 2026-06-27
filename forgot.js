async function resetPassword() {

    const email = document.getElementById("email").value;
    const newPassword = document.getElementById("newPassword").value;

    const response = await fetch("http://localhost:3000/reset-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email,
            newPassword
        })
    });

    const data = await response.json();

    alert(data.message);
}