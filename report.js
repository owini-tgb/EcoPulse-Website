const form = document.getElementById("reportForm");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);

    const data = {
        type: formData.get("type"),
        location: formData.get("location"),
        datetime: formData.get("datetime"),
        description: formData.get("description")
    };

    const res = await fetch("/report-disaster", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await res.json();

    msg.innerText = result.message;
    msg.style.color = result.success ? "green" : "red";

    if (result.success) {
        form.reset();
    }
});