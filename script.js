const districtSelect = document.getElementById('districtSelect');

const districtWeather = {
    colombo:      { city: 'Colombo, Sri Lanka',  temp: 15, humidity: '78% High', uv: '7', cloud: '85% High', wind: '24 km/h NW Strong', sunset: '8.50 pm' },
    gampaha:      { city: 'Gampaha, Sri Lanka',  temp: 14, humidity: '80% High', uv: '6', cloud: '80% High', wind: '18 km/h N Moderate', sunset: '8.48 pm' },
    kandy:        { city: 'Kandy, Sri Lanka',    temp: 11, humidity: '82% High', uv: '5', cloud: '90% High', wind: '12 km/h NE Moderate', sunset: '8.45 pm' },
    galle:        { city: 'Galle, Sri Lanka',    temp: 17, humidity: '75% High', uv: '8', cloud: '70% Moderate', wind: '20 km/h SW Strong', sunset: '8.52 pm' },
    jaffna:       { city: 'Jaffna, Sri Lanka',   temp: 22, humidity: '68% Moderate', uv: '9', cloud: '50% Moderate', wind: '15 km/h N Moderate', sunset: '8.40 pm' },
    'nuwara-eliya': { city: 'Nuwara Eliya, Sri Lanka', temp: 7, humidity: '90% Very High', uv: '4', cloud: '95% Very High', wind: '30 km/h W Strong', sunset: '8.43 pm' },
};

const cityEl = document.querySelector('.current-city');
const tempEl = document.querySelector('.current-temp');
const humidityEl = document.querySelectorAll('.metric-value')[0];
const uvEl = document.querySelectorAll('.metric-value')[1];
const cloudEl = document.querySelectorAll('.metric-value')[2];
const windEl = document.querySelectorAll('.metric-value')[3];
const sunsetTimeEl = document.querySelector('.sunset-time');

districtSelect.addEventListener('change', () => {
    const data = districtWeather[districtSelect.value];
    if (!data) return;

    cityEl.textContent = data.city;
    tempEl.innerHTML = `${data.temp}<sup>°</sup>`;
    humidityEl.textContent = data.humidity;
    uvEl.innerHTML = `${data.uv} <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg> High`;
    cloudEl.textContent = data.cloud;
    windEl.innerHTML = `${data.wind.replace('km/h', '<small>km/h</small>')}`;
    sunsetTimeEl.textContent = data.sunset;
});
