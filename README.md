# Weather App

Type a city and see the current weather plus a 5-day forecast. Built with plain HTML, CSS and JavaScript.

##g Features
- City search (geocoding included)
- Current temperature, feels-like, humidity and wind
- 5-day forecast with highs and lows
- °C / °F toggle
- Remembers your last city
- Responsive, with light and dark mode

## Data source
Uses the free [Open-Meteo](https://open-meteo.com/) APIs, which need **no API key**. That makes it safe to host on GitHub Pages, because there is no secret to leak.

> Want OpenWeatherMap instead? You can swap the fetch calls, but a key placed in front-end code is visible to anyone. For a public repo, route requests through a small backend and keep the key in an environment variable.

## Run it
No build step. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy free with GitHub Pages
Repo **Settings → Pages → Deploy from a branch → main / (root)**.

## Ideas to extend
- "Use my location" button
- Hourly forecast
- Recent searches list
- Background that changes with the weather

## License
MIT
