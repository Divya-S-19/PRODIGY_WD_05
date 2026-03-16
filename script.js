// Open-Meteo API - Free, no API key required
const API_BASE = 'https://api.open-meteo.com/v1/forecast';

async function getWeather(lat, lon, locationName = '') {
    const loadingEl = document.getElementById('loading');
    const weatherEl = document.getElementById('weatherInfo');
    const errorEl = document.getElementById('error');
    
    loadingEl.style.display = 'block';
    weatherEl.classList.remove('show');
    errorEl.style.display = 'none';
    weatherEl.innerHTML = '';

    try {
        const url = `${API_BASE}?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
        
        const response = await fetch(url);
        const data = await response.json();

        const current = data.current_weather;
        const daily = data.daily;
        
        const tempC = Math.round(current.temperature);
        const tempF = Math.round(current.temperature * 1.8 + 32);
        const windSpeed = Math.round(current.windspeed);
        
        // Simple weather description based on conditions
        let description = 'Clear';
        if (current.temperature < 0) description = 'Very Cold';
        else if (current.temperature < 10) description = 'Cold';
        else if (current.windspeed > 20) description = 'Windy';
        
        weatherEl.innerHTML = `
            <div class="city">${locationName || 'Current Location'}</div>
            <div class="temp">${tempC}°C <span style="font-size: 1.5rem;">(${tempF}°F)</span></div>
            <div class="description">${description}</div>
            <div class="details">
                <div class="detail-item">
                    <div>Feels Like</div>
                    <div class="detail-value">${tempC}°C</div>
                </div>
                <div class="detail-item">
                    <div>Wind</div>
                    <div class="detail-value">${windSpeed} km/h</div>
                </div>
                <div class="detail-item">
                    <div>Humidity</div>
                    <div class="detail-value">${data.hourly.relative_humidity_2m[0]}%</div>
                </div>
                <div class="detail-item">
                    <div>Today's High</div>
                    <div class="detail-value">${Math.round(daily.temperature_2m_max[0])}°C</div>
                </div>
            </div>
        `;

        weatherEl.classList.add('show');
    } catch (error) {
        errorEl.textContent = 'Unable to fetch weather data. Please try again.';
        errorEl.style.display = 'block';
    } finally {
        loadingEl.style.display = 'none';
    }
}

async function getWeatherByCity() {
    const cityInput = document.getElementById('cityInput');
    const city = cityInput.value.trim();
    
    if (!city) {
        alert('Please enter a city name');
        return;
    }

    try {
        // Geocoding API (free)
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoData = await geoResponse.json();
        
        if (geoData.results && geoData.results.length > 0) {
            const { latitude, longitude, name } = geoData.results[0];
            await getWeather(latitude, longitude, name);
        } else {
            throw new Error('City not found');
        }
    } catch (error) {
        document.getElementById('error').textContent = 'City not found. Please check spelling.';
        document.getElementById('error').style.display = 'block';
    }
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                await getWeather(latitude, longitude);
            },
            (error) => {
                document.getElementById('error').textContent = 'Location access denied. Please enter a city manually.';
                document.getElementById('error').style.display = 'block';
            }
        );
    } else {
        alert('Geolocation not supported by this browser.');
    }
}

// Enter key support
document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        getWeatherByCity();
    }
});

// Load current location on page load
window.addEventListener('load', getCurrentLocation);
