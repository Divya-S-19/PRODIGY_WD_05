const apiKey = "f5dfa562ba760fa45aef1cd1ebf73748";

const loader = document.getElementById("loader");
const error = document.getElementById("error");
const toggleBtn = document.getElementById("toggleMode");

toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

function showLoader(show) {
    loader.style.display = show ? "block" : "none";
}

function getWeather() {
    const city = document.getElementById("cityInput").value;

    if (!city) {
        error.innerText = "Please enter a city name";
        return;
    }

    error.innerText = "";
    showLoader(true);

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`)
        .then(res => res.json())
        .then(data => {
            if (data.cod !== 200) {
                error.innerText = "City not found!";
                showLoader(false);
                return;
            }
            displayWeather(data);
            getForecast(city);
        })
        .catch(() => error.innerText = "Something went wrong!")
        .finally(() => showLoader(false));
}

function getForecast(city) {
    fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`)
        .then(res => res.json())
        .then(data => displayForecast(data));
}

function displayWeather(data) {
    document.getElementById("cityName").innerText = data.name;
    document.getElementById("temperature").innerText = `🌡 ${data.main.temp}°C`;
    document.getElementById("description").innerText = data.weather[0].description;
    document.getElementById("humidity").innerText = `💧 Humidity: ${data.main.humidity}%`;
    document.getElementById("wind").innerText = `🌬 Wind: ${data.wind.speed} m/s`;

    const icon = data.weather[0].icon;
    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

function displayForecast(data) {
    const forecastDiv = document.getElementById("forecast");
    forecastDiv.innerHTML = "";

    const daily = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    daily.slice(0, 5).forEach(day => {
        const div = document.createElement("div");
        div.classList.add("forecast-day");

        const date = new Date(day.dt_txt).toLocaleDateString();

        div.innerHTML = `
            <p>${date}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
            <p>${day.main.temp}°C</p>
        `;

        forecastDiv.appendChild(div);
    });
}

function getLocationWeather() {
    navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        showLoader(true);

        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`)
            .then(res => res.json())
            .then(data => {
                displayWeather(data);
                getForecast(data.name);
            })
            .finally(() => showLoader(false));
    });
}
