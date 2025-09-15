if (!localStorage.getItem("loggedInUser")) {
    window.location.href = "login.html";
  }
const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const weatherCard = document.querySelector(".weatherCard");
const logoutBtn = document.getElementById("logoutBtn");
const suggestionsList = document.getElementById("suggestions");
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
  });
const apiKey = "84e2e651d45700ebe9f9b26ccdd44f37";
const countryNames = {
    IN: "India", US: "United States", GB: "United Kingdom",
    CA: "Canada", AU: "Australia", FR: "France", DE: "Germany",
    JP: "Japan", CN: "China", BR: "Brazil"
  };
let debounceTimeout;
cityInput.addEventListener("input", () => {
    const query = cityInput.value.trim();
    clearTimeout(debounceTimeout);
    if (query.length < 2) { suggestionsList.innerHTML = ""; return; }
    debounceTimeout = setTimeout(() => fetchCitySuggestions(query), 300);
  });
async function fetchCitySuggestions(query) {
    try {
      const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`;
      const res = await fetch(url);
      const cities = await res.json();
      suggestionsList.innerHTML = "";
      cities.forEach((city) => {
        const countryFull = countryNames[city.country] || city.country;
        const li = document.createElement("li");
        li.textContent = `${city.name}${city.state ? ", " + city.state : ""}, ${countryFull}`;
        li.addEventListener("click", () => {
          cityInput.value = city.name;
          suggestionsList.innerHTML = "";
        });
        suggestionsList.appendChild(li);
      });
    } catch (err) { console.error("Autocomplete error:", err); }
  }
weatherForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (!city) { displayError("Please enter a city name."); return; }
    try {
      weatherCard.style.display = "none";
      const current = await getCurrentWeather(city);
      const forecast = await getForecast(city);
      displayWeatherInfo(current, forecast);
    } catch (err) {
      console.error(err);
      displayError(err.message || "Failed to fetch weather.");
    }
  });
async function getCurrentWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather not found for "${city}".`);
    return await res.json();
  }
async function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Forecast not available.");
    return await res.json();
  }
function displayWeatherInfo(current, forecast) {
    if (!current || !current.main) { displayError("No weather data."); return; }
    const countryFull = countryNames[current.sys?.country] || current.sys?.country || "";
    const cityName = `${current.name}${countryFull ? ", " + countryFull : ""}`;
    const tempC = Math.round(current.main.temp);
    const desc = current.weather?.[0]?.description || "";
    const mainWeather = current.weather?.[0]?.main || "";
    const humidity = current.main.humidity;
    const wind = current.wind?.speed || 0;
    const emoji = weatherEmojiFor(mainWeather);
    let hourlyHtml = "";
    if (forecast && Array.isArray(forecast.list)) {
      const nextHours = forecast.list.slice(0, 8);
      hourlyHtml += `<div class="hourlyTitle small">Next 24 Hours</div>`;
      hourlyHtml += `<div class="hourlyContainer">`;
      nextHours.forEach(h => {
        const date = new Date(h.dt * 1000);
        const hourLabel = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const temp = Math.round(h.main.temp);
        const wdesc = h.weather?.[0]?.description || "";
        const icon = h.weather?.[0]?.icon ? `http://openweathermap.org/img/wn/${h.weather[0].icon}@2x.png` : "";
        const pop = Math.round((h.pop || 0) * 100);
        hourlyHtml += `
          <div class="hourCard">
            <div class="hourLabel">${hourLabel}</div>
            <div class="hourIcon"><img src="${icon}" alt="${wdesc}"/></div>
            <div class="hourTemp">${temp}°</div>
            <div class="hourPop small">☔ ${pop}%</div>
          </div>`;
      });
      hourlyHtml += `</div>`;
    }
    let dailyHtml = "";
    if (forecast && Array.isArray(forecast.list)) {
      const days = {};
      forecast.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
        if (!days[day]) days[day] = { min: item.main.temp_min, max: item.main.temp_max, icon: item.weather[0].icon, desc: item.weather[0].description };
        else {
          days[day].min = Math.min(days[day].min, item.main.temp_min);
          days[day].max = Math.max(days[day].max, item.main.temp_max);
        }
      });
      const dayKeys = Object.keys(days).slice(0, 5);
      dailyHtml += `<div class="dailyTitle small">5-Day Forecast</div><div class="dailyContainer">`;
      dayKeys.forEach(day => {
        const d = days[day];
        dailyHtml += `
          <div class="dayCard">
            <div class="dayLabel">${day}</div>
            <div class="dayIcon"><img src="http://openweathermap.org/img/wn/${d.icon}@2x.png" alt="${d.desc}"/></div>
            <div class="dayTemps small">${Math.round(d.max)}° / ${Math.round(d.min)}°</div>
            <div class="dayDesc small">${d.desc}</div>
          </div>`;
      });
      dailyHtml += `</div>`;
    }
    weatherCard.innerHTML = `
      <div class="topRow">
        <div class="city-info">
          <div class="weatherEmoji">${emoji}</div>
          <div class="cityDisplay">${cityName}</div>
        </div>
        <div class="current-weather-info">
          <div class="tempDisplay">${tempC}°C</div>
          <div class="small">${desc}</div>
          <div class="infoRow">
            <div class="small">💧 ${humidity}%</div>
            <div class="small">💨 ${wind} m/s</div>
          </div>
        </div>
      </div>
      <div class="separator"></div>
      ${hourlyHtml}
      ${dailyHtml}
      <div class="attribution small">Data: OpenWeatherMap</div>
    `;
    weatherCard.style.display = "flex";
    setWeatherBackground(mainWeather);
  }
function displayError(message) {
    weatherCard.style.display = "flex";
    weatherCard.innerHTML = `<div class="error">${message}</div>`;
  }
function weatherEmojiFor(main) {
    if (!main) return "🌈";
    const m = main.toLowerCase();
    if (m.includes("cloud")) return "☁️";
    if (m.includes("rain")) return "🌧️";
    if (m.includes("thunder")) return "⛈️";
    if (m.includes("snow")) return "❄️";
    if (m.includes("clear")) return "☀️";
    if (m.includes("mist") || m.includes("fog") || m.includes("haze")) return "🌫️";
    return "🌤️";
  }
function setWeatherBackground(condition) {
    weatherCard.classList.remove(...Array.from(weatherCard.classList).filter(c => c.startsWith("card-")));
    if (!condition) { weatherCard.classList.add("card-default"); return; }
    const c = condition.toLowerCase();
    if (c.includes("rain")) weatherCard.classList.add("card-rainy");
    else if (c.includes("thunder")) weatherCard.classList.add("card-thunder");
    else if (c.includes("snow")) weatherCard.classList.add("card-snowy");
    else if (c.includes("cloud")) weatherCard.classList.add("card-cloudy");
    else if (c.includes("clear")) weatherCard.classList.add("card-sunny");
    else if (c.includes("mist") || c.includes("fog")) weatherCard.classList.add("card-foggy");
    else weatherCard.classList.add("card-default");
  }