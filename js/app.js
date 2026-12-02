import { readSaved, save } from "./storage.js";
import { getJson, buildWeatherUrl, searchCity } from "./api.js";
const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const statusMessage = document.querySelector("#status");
const forecastList = document.querySelector("#forecast-list");
const favoriteButton = document.querySelector("#favorite-button");
const favoritesList = document.querySelector("#favorites-list");
const favoriteCount = document.querySelector("#favorite-count");
const clearFavoritesButton = document.querySelector("#clear-favorites");
const refreshButton = document.querySelector("#refresh-weather");
const unitButtons = document.querySelectorAll("[data-unit]");

// Default city for new users.
const defaultCity = {
  name: "Kelowna",
  country: "Canada",
  latitude: 49.888,
  longitude: -119.496
};

// Restore the previously selected city.
let currentCity = readSaved("weather-last-city", defaultCity);

// Return to Kelowna if the saved data is invalid.
if (
  !currentCity ||
  typeof currentCity.name !== "string" ||
  !Number.isFinite(currentCity.latitude) ||
  !Number.isFinite(currentCity.longitude) ||
  Math.abs(currentCity.latitude) > 90 ||
  Math.abs(currentCity.longitude) > 180
) {
  currentCity = defaultCity;
}

let unit = readSaved("weather-unit", "celsius");
if (unit !== "fahrenheit") unit = "celsius";
let favorites = readSaved("weather-favorites", []);
if (!Array.isArray(favorites)) favorites = [];
// Ignore saved entries that are not valid city objects.
favorites = favorites.filter(city =>
  city && typeof city.name === "string" &&
  Number.isFinite(city.latitude) && Math.abs(city.latitude) <= 90 &&
  Number.isFinite(city.longitude) && Math.abs(city.longitude) <= 180
);
let latestRequest = 0;
const weatherPanels = document.querySelectorAll(".current-card, .forecast-section");
function setBusy(busy) {
    refreshButton.disabled = busy;
    clearFavoritesButton.disabled = busy || favorites.length === 0;
  searchButton.disabled = busy;
  favoriteButton.disabled = busy;
  unitButtons.forEach(button => { button.disabled = busy; });
  favoritesList.querySelectorAll("button").forEach(button => { button.disabled = busy; });
}

function showStatus(message, kind = "") {
  statusMessage.className = kind ? `status ${kind}` : "status";
  statusMessage.textContent = message;
  weatherPanels.forEach(panel => { panel.hidden = kind !== "loaded"; });
  document.querySelector("#retry-button").hidden = kind !== "error" && kind !== "empty";
}

function weatherDescription(code) {
  if (code === 0) return { icon: "☀️", text: "Clear sky" };
  if (code === 1 || code === 2) return { icon: "🌤️", text: "Partly cloudy" };
  if (code === 3) return { icon: "☁️", text: "Overcast" };
  if ([45, 48].includes(code)) return { icon: "🌫️", text: "Fog" };
  if ([51, 53, 55, 56, 57].includes(code)) return { icon: "🌦️", text: "Drizzle" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { icon: "🌧️", text: "Rain" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: "❄️", text: "Snow" };
  if ([95, 96, 99].includes(code)) return { icon: "⛈️", text: "Thunderstorm" };
  return { icon: "🌡️", text: "Weather conditions" };
}

function formatTemperature(value) {
  return value == null ? "--" : `${Math.round(value)}°`;
}

function updateUnitButtons() {
  for (const button of unitButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.unit === unit));
  }
}

function renderCurrent(city, data) {
  const now = data.current;
  const weather = weatherDescription(now.weather_code);

  document.querySelector("#current-heading").textContent = `${city.name}, ${city.country || "Unknown country"}`;
  document.querySelector("#updated-at").textContent = `Weather as of ${now.time.replace("T", " ")} (local time)`;
  document.querySelector("#weather-icon").textContent = weather.icon;
  document.querySelector("#temperature").textContent = formatTemperature(now.temperature_2m);
  document.querySelector("#description").textContent = weather.text;
  document.querySelector("#feels-like").textContent = formatTemperature(now.apparent_temperature);
  document.querySelector("#humidity").textContent = `${now.relative_humidity_2m}%`;
  document.querySelector("#wind-speed").textContent = `${Math.round(now.wind_speed_10m)} km/h`;
}

function renderForecast(data) {
  forecastList.replaceChildren();
  const days = data.daily;

  days.time.forEach((date, index) => {
    const weather = weatherDescription(days.weather_code[index]);
    const card = document.createElement("article");
    card.className = "day-card";

    const day = document.createElement("p");
    day.className = "day";
    day.textContent = index === 0
      ? "Today"
      : new Intl.DateTimeFormat("en-CA", { weekday: "short", timeZone: "UTC" })
          .format(new Date(`${date}T12:00:00Z`));

    const icon = document.createElement("span");
    icon.className = "day-icon";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", weather.text);
    icon.textContent = weather.icon;

    const temperatures = document.createElement("p");
    temperatures.className = "day-temps";
    temperatures.textContent = `${formatTemperature(days.temperature_2m_max[index])} / ${formatTemperature(days.temperature_2m_min[index])}`;

    const rain = document.createElement("p");
    rain.className = "day-rain";
    const chance = days.precipitation_probability_max[index];
    rain.textContent = `Precip: ${chance == null ? "--" : chance + "%"}`;

    card.append(day, icon, temperatures, rain);
    forecastList.append(card);
  });
}

function isFavorite(city) {
  return favorites.some(favorite => favorite.latitude === city.latitude && favorite.longitude === city.longitude);
}

function renderFavorites() {
    favoriteCount.textContent = `Saved cities: ${favorites.length}`;
  clearFavoritesButton.disabled = favorites.length === 0;
  favoriteButton.setAttribute("aria-pressed", String(isFavorite(currentCity)));
  favoriteButton.textContent = isFavorite(currentCity) ? "★ Saved" : "☆ Save city";
  favoritesList.replaceChildren();

  if (favorites.length === 0) {
    const message = document.createElement("p");
    message.className = "muted";
    message.textContent = "No favourite cities yet. Choose ‘Save city’ above.";
    favoritesList.append(message);
    return;
  }

  favorites.forEach((city, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${city.name}, ${city.country || "Unknown country"}`;
    button.dataset.cityIndex = String(index);
    favoritesList.append(button);
  });
}

async function loadWeather(city) {
  const requestNumber = ++latestRequest;
  showStatus(`Loading live weather for ${city.name}…`, "loading");
  setBusy(true);

  try {
    const data = await getJson(buildWeatherUrl(city, unit));
    if (requestNumber !== latestRequest) return;
    if (!data.current || !data.daily || !Array.isArray(data.daily.time) || data.daily.time.length === 0) {
      throw new Error("Incomplete weather data from the API");
    }
    currentCity = city;
renderCurrent(city, data);
renderForecast(data);

// Save the last successfully loaded city.
save("weather-last-city", currentCity);

renderFavorites();
    showStatus(`Showing live weather for ${city.name}.`, "loaded");
  } catch (error) {
    if (requestNumber !== latestRequest) return;
    showStatus(`Could not load the weather. Check your connection and try again. (${error.message})`, "error");
  } finally {
    if (requestNumber === latestRequest) setBusy(false);
  }
}

// Interactivity 1: type a city name, geocode it, then fetch its weather.
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = cityInput.value.trim();
  if (!name) {
    showStatus("Enter a city name to search.", "empty");
    return;
  }

  setBusy(true);
  showStatus(`Searching for ${name}…`, "loading");
  const thisSearch = ++latestRequest;

  try {
    const city = await searchCity(name);
    if (thisSearch !== latestRequest) return;
    if (!city) {
      showStatus(`No cities found for “${name}”. Try a different spelling.`, "empty");
      return;
    }
    await loadWeather(city);
  } catch (error) {
    if (thisSearch !== latestRequest) return;
    showStatus(`Search failed. Check your connection and try again. (${error.message})`, "error");
  } finally {
    if (thisSearch === latestRequest) setBusy(false);
  }
});

// Interactivity 2: switch between Celsius and Fahrenheit.
unitButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (unit === button.dataset.unit) return;
    unit = button.dataset.unit;
    save("weather-unit", unit);
    updateUnitButtons();
    loadWeather(currentCity);
  });
});

// Interactivity 3: save/remove favourites using localStorage.
favoriteButton.addEventListener("click", () => {
  if (isFavorite(currentCity)) {
    favorites = favorites.filter(city => !(
      city.latitude === currentCity.latitude && city.longitude === currentCity.longitude
    ));
  } else {
    favorites.push({ ...currentCity });
  }
  save("weather-favorites", favorites);
  renderFavorites();
});

favoritesList.addEventListener("click", event => {
  const button = event.target.closest("button[data-city-index]");
  if (button && !button.disabled) loadWeather(favorites[Number(button.dataset.cityIndex)]);
});
clearFavoritesButton.addEventListener("click", () => {
  if (!confirm("Remove all saved favourite cities?")) return;

  favorites = [];
  save("weather-favorites", favorites);
  renderFavorites();
});
document.querySelector("#retry-button").addEventListener("click", () => loadWeather(currentCity));
// Manually refresh weather for the selected city.
refreshButton.addEventListener("click", () => {
  loadWeather(currentCity);
});
updateUnitButtons();
renderFavorites();
loadWeather(currentCity);
