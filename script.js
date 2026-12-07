g// Uses Open-Meteo: free, no API key needed.
const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const API = "https://api.open-meteo.com/v1/forecast";
const KEY = "weather-last-v1";
const $ = (id) => document.getElementById(id);

// WMO weather codes -> [description, emoji]
const CODES = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"], 3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"], 48: ["Freezing fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌦️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌧️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "🌨️"], 75: ["Heavy snow", "❄️"], 77: ["Snow grains", "❄️"],
  80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"], 82: ["Violent showers", "⛈️"],
  85: ["Snow showers", "🌨️"], 86: ["Snow showers", "🌨️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm, hail", "⛈️"], 99: ["Thunderstorm, hail", "⛈️"],
};
const code = (c) => CODES[c] || ["Unknown", "🌡️"];

let unit = "celsius";
let place = null; // { name, country, latitude, longitude }

function setStatus(msg, isError = false) {
  const s = $("status");
  s.textContent = msg;
  s.className = isError ? "error" : "";
}

async function findCity(name) {
  const res = await fetch(`${GEO}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`);
  if (!res.ok) throw new Error("Could not search for that city.");
  const data = await res.json();
  if (!data.results || !data.results.length) throw new Error(`No city found for “${name}”.`);
  return data.results[0];
}

async function getWeather() {
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: 5,
    temperature_unit: unit,
    wind_speed_unit: unit === "celsius" ? "kmh" : "mph",
  });
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error("Could not load the weather. Try again.");
  return res.json();
}

function show(data) {
  const c = data.current, u = data.current_units;
  const [text, icon] = code(c.weather_code);
  $("place").textContent = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
  $("desc").textContent = text;
  $("icon").textContent = icon;
  $("temp").textContent = Math.round(c.temperature_2m) + u.temperature_2m;
  $("feels").textContent = Math.round(c.apparent_temperature) + u.apparent_temperature;
  $("humidity").textContent = c.relative_humidity_2m + u.relative_humidity_2m;
  $("wind").textContent = Math.round(c.wind_speed_10m) + " " + u.wind_speed_10m;
  $("card").hidden = false;

  const box = $("forecast");
  box.innerHTML = "";
  data.daily.time.forEach((d, i) => {
    const [t, ic] = code(data.daily.weather_code[i]);
    const el = document.createElement("div");
    el.className = "day";
    const label = new Date(d + "T00:00").toLocaleDateString("en", { weekday: "short" });
    el.innerHTML = `<b></b><span class="ic" title=""></span><span class="hi"></span><br><small></small>`;
    el.querySelector("b").textContent = i === 0 ? "Today" : label;
    el.querySelector(".ic").textContent = ic;
    el.querySelector(".ic").title = t;
    el.querySelector(".hi").textContent = Math.round(data.daily.temperature_2m_max[i]) + "°";
    el.querySelector("small").textContent = Math.round(data.daily.temperature_2m_min[i]) + "°";
    box.appendChild(el);
  });
  $("forecastWrap").hidden = false;
}

async function load() {
  setStatus("Loading…");
  try {
    show(await getWeather());
    setStatus("");
  } catch (err) {
    setStatus(err.message || "Something went wrong.", true);
  }
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("city").value.trim();
  if (!name) return;
  setStatus("Searching…");
  try {
    place = await findCity(name);
    try { localStorage.setItem(KEY, name); } catch {}
    await load();
  } catch (err) {
    $("card").hidden = true;
    $("forecastWrap").hidden = true;
    setStatus(err.message || "Something went wrong.", true);
  }
});

function setUnit(u) {
  unit = u;
  $("cBtn").classList.toggle("on", u === "celsius");
  $("fBtn").classList.toggle("on", u === "fahrenheit");
  if (place) load();
}
$("cBtn").onclick = () => setUnit("celsius");
$("fBtn").onclick = () => setUnit("fahrenheit");

// Restore last searched city
try {
  const last = localStorage.getItem(KEY);
  if (last) { $("city").value = last; $("form").requestSubmit(); }
} catch {}
