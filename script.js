const districtSelect = document.getElementById("districtSelect");

// ---------------- COORDINATES ----------------
const districtCoords = {
    colombo: { lat: 6.9271, lon: 79.8612 },
    gampaha: { lat: 7.0873, lon: 80.0144 },
    kalutara: { lat: 6.5854, lon: 79.9607 },
    kandy: { lat: 7.2906, lon: 80.6337 },
    matale: { lat: 7.4675, lon: 80.6234 },
    "nuwara-eliya": { lat: 6.9497, lon: 80.7891 },
    galle: { lat: 6.0535, lon: 80.2210 },
    matara: { lat: 5.9549, lon: 80.5550 },
    hambantota: { lat: 6.1241, lon: 81.1011 },
    jaffna: { lat: 9.6615, lon: 80.0255 },
    kilinochchi: { lat: 9.3961, lon: 80.3982 },
    mannar: { lat: 8.9766, lon: 79.9041 },
    vavuniya: { lat: 8.7514, lon: 80.4971 },
    trincomalee: { lat: 8.5874, lon: 81.2152 },
    batticaloa: { lat: 7.7170, lon: 81.7000 },
    ampara: { lat: 7.3018, lon: 81.6747 },
    puttalam: { lat: 8.0362, lon: 79.8283 },
    kurunegala: { lat: 7.4863, lon: 80.3623 },
    anuradhapura: { lat: 8.3114, lon: 80.4037 },
    polonnaruwa: { lat: 7.9403, lon: 81.0188 },
    badulla: { lat: 6.9934, lon: 81.0550 },
    moneragala: { lat: 6.8728, lon: 81.3507 },
    ratnapura: { lat: 6.6828, lon: 80.3992 },
    kegalle: { lat: 7.2513, lon: 80.3464 },
    mullaitivu: { lat: 9.2671, lon: 80.8142 }
};

// ---------------- IMAGES ----------------
const districtImages = {
    colombo: "colombo.png",
    gampaha: "gampaha.png",
    kalutara: "kalutara.png",
    kandy: "kandy.png",
    matale: "matale.png",
    "nuwara-eliya": "nuwara-eliya.png",
    galle: "galle.png",
    matara: "matara.png",
    hambantota: "hambantota.png",
    jaffna: "jaffna.png",
    kilinochchi: "kilinochchi.png",
    mannar: "mannar.png",
    vavuniya: "vavuniya.png",
    trincomalee: "trincomalee.png",
    batticaloa: "batticaloa.png",
    ampara: "ampara.png",
    puttalam: "puttalam.png",
    kurunegala: "kurunegala.png",
    anuradhapura: "anuradhapura.png",
    polonnaruwa: "polonnaruwa.png",
    badulla: "badulla.png",
    moneragala: "moneragala.png",
    ratnapura: "ratnapura.png",
    kegalle: "kegalle.png",
    mullaitivu: "mullaitivu.png"
};

// ---------------- LIVE CLOCK ----------------
function updateClock() {
    const now = new Date();
    document.getElementById("liveTime").innerText =
        now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

// ---------------- WEATHER ----------------
async function loadWeather(cityKey) {
    const city = districtCoords[cityKey];
    if (!city) return;

    const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${city.lat}&longitude=${city.lon}` +
        `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover,uv_index` +
        `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
        `&timezone=auto`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        const current = data.current;

        // ---------------- VALUES ----------------
        document.getElementById("tempValue").innerText =
            Math.round(current.temperature_2m) + "°";

        document.getElementById("humidityValue").innerText =
            current.relative_humidity_2m + "%";

        document.getElementById("windValue").innerText =
            current.wind_speed_10m + " km/h";

        document.getElementById("cloudValue").innerText =
            current.cloud_cover + "%";

        document.getElementById("uvValue").innerText =
            current.uv_index;

        // ---------------- CITY TEXT ----------------
        document.getElementById("cityName").innerText =
            cityKey
                .split("-")
                .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" ") + ", Sri Lanka";

        // ---------------- HERO IMAGE ----------------
        document.getElementById("cityImage").src =
            districtImages[cityKey] || "colombo.png";

        // ---------------- WEEK FORECAST ----------------
        const days = data.daily.time;
        const tempsMax = data.daily.temperature_2m_max;

        document.querySelectorAll(".forecast-day").forEach((el, i) => {
            if (days[i]) {
                const date = new Date(days[i]);
                const dayName = date.toLocaleDateString("en-US", {
                    weekday: "short"
                });

                el.querySelector(".forecast-day-name").innerText = dayName;
                el.querySelector(".forecast-temp").innerHTML =
                    Math.round(tempsMax[i]) + "<sup>°c</sup>";
            }
        });

    } catch (err) {
        console.error("Weather Error:", err);
    }
}

// ---------------- CHANGE EVENT ----------------
districtSelect.addEventListener("change", (e) => {
    loadWeather(e.target.value);
});

// ---------------- DEFAULT ----------------
loadWeather("colombo");