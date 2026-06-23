const form = document.getElementById("reportForm");
const popup = document.getElementById("popup");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const data = {
        fullname: document.getElementById("fullname").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        location: document.getElementById("location").value,
        type: document.getElementById("type").value,
        severity: document.getElementById("severity").value,
        people: document.getElementById("people").value,
        description: document.getElementById("description").value
    };

    console.log(data);

    popup.classList.add("show");

    form.reset();


    fetch("http://localhost:3000/report", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        console.log(result);
        popup.classList.add("show");
        form.reset();
    })
    .catch(err => console.error(err));
});

function closePopup() {
    popup.classList.remove("show");
}