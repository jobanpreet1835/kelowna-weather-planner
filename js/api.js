export async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.reason || "Weather service error");
  return data;
}

export function buildWeatherUrl(city, unit) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", city.latitude);
  url.searchParams.set("longitude", city.longitude);
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max");
  url.searchParams.set("temperature_unit", unit);
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");
  return url;
}


export async function searchCity(name) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", name);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  const data = await getJson(url);
  const place = data.results?.[0];
  if (!place) return null;
  return { name: place.name, country: place.country || "Unknown country",
    latitude: place.latitude, longitude: place.longitude };
}
