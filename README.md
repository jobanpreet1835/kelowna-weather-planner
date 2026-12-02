# Kelowna Weather Planner — COSC 219 Final Project

Okanagan College | Jobanpreet Singh and Harsahib Singh

## What it does and how to run
Shows live current weather and a seven-day forecast. Search for a city, switch Celsius/Fahrenheit and save or remove favourite cities. Open the project folder in VS Code and use Live Server on `index.html` (JavaScript modules require HTTP rather than opening the file directly). Internet access is required.

Live site: https://jobanpreet1835.github.io/kelowna-weather-planner/ (verify after publishing).

## API and setup
Open-Meteo [forecast API](https://open-meteo.com/en/docs) and [geocoding API](https://open-meteo.com/en/docs/geocoding-api). No API key or server setup is needed. All API calls use HTTPS and check `response.ok`.

## Design note
We chose plain JavaScript modules rather than a framework to keep the application small and understandable. API requests, storage and interface logic are separated into files. We use one weather request for current and daily data rather than separate calls. Searching requires geocoding first because coordinates are needed for the forecast, so these dependent requests cannot run in parallel. CSS Grid and Flexbox provide responsive layouts without Bootstrap.

## Accessibility statement
The app uses semantic headings, labelled inputs, native buttons, visible focus indicators, a live status region, and accessible names for forecast icons. Before submitting, record actual keyboard, 320px/1440px and Lighthouse accessibility test results here; these manual checks and a live API test are not yet confirmed. City search currently selects the first matching result rather than offering a list of similarly named cities. Weather requires a network connection.

## AI statement
We used ChatGPT to help generate and revise prototype and final code, explain JavaScript, debug, organize modules, improve error handling, and prepare testing and demo guidance. We are responsible for reviewing, understanding and testing the submitted code.

## Division of work
Complete before submitting with the actual feature contributions and commits of each partner (do not invent contributions):
- Jobanpreet Singh: [actual features and testing]
- Harsahib Singh: [actual features and testing]
