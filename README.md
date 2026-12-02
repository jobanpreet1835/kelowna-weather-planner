# Kelowna Weather Planner — COSC 219 Final Project

**Okanagan College**

**Project Partners:** 
Jobanpreet Singh (300363558)   
Harsahib Singh   (300365185)

## What it does and how to run

Kelowna Weather Planner is a responsive web application that displays live current weather and a seven-day forecast for cities around the world.

### Features

- Live current weather and seven-day forecast.
- Worldwide city search.
- Celsius and Fahrenheit temperature switching.
- Save and remove favourite cities.
- Remember the last selected city.
- Display the number of saved favourite cities.
- Clear all favourites with confirmation.
- Manually refresh weather information.
- Responsive layouts for mobile and desktop devices.
- Loading, empty and error states.

### How to run

1. Clone or download the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using Live Server.
4. Make sure an internet connection is available.

**Live website:** https://jobanpreet1835.github.io/kelowna-weather-planner/

## API and setup

We use the Open-Meteo forecast and geocoding APIs to retrieve live weather information.

- Forecast API: https://open-meteo.com/en/docs
- Geocoding API: https://open-meteo.com/en/docs/geocoding-api

No API key or additional server setup is required. All API requests use HTTPS, and we check `response.ok` to handle unsuccessful requests.

## Design decisions

We chose plain JavaScript modules instead of a framework to keep the application lightweight, organized and easy to maintain.

We separated the API requests, browser storage and interface logic into individual JavaScript files.

We decided to retrieve current weather and the seven-day forecast using one API request rather than making separate requests. This reduces unnecessary network requests.

City searches use the geocoding API first because the weather API requires latitude and longitude coordinates.

We chose CSS Grid and Flexbox instead of Bootstrap to maintain greater control over the responsive layout.

We use localStorage to preserve favourite cities, temperature preferences and the last selected city between visits.

## Accessibility statement

We designed the application with accessibility and usability in mind.

The application includes:

- Semantic HTML and properly structured headings.
- Labelled form inputs.
- Native buttons and keyboard navigation support.
- Visible keyboard focus indicators.
- Accessible weather icon descriptions.
- Live status messages.
- Responsive layouts.
- Confirmation before deleting all favourite cities.
- Disabled buttons during appropriate loading and empty states.

The application received a Lighthouse accessibility score of 100/100 during desktop testing before the additional features were introduced.

We also successfully tested last-city persistence by selecting Toronto, closing the application and reopening it.

Final keyboard navigation, responsive layout and accessibility checks will be completed on the combined version before final submission.

One current limitation is that city searches select the first matching location instead of displaying multiple matching cities. Weather information also requires an internet connection.

## AI statement

We used ChatGPT as a development aid for suggestions, debugging, JavaScript explanations and implementation guidance. Both partners are responsible for understanding, reviewing, integrating and testing their respective contributions.

## Division of work

### Jobanpreet Singh

- Initial project development and prototype implementation.
- Open-Meteo API integration.
- City search and geocoding functionality.
- Current weather information and seven-day forecast.
- Celsius and Fahrenheit temperature switching.
- Initial favourite city and localStorage functionality.
- Loading, empty and error state handling.
- JavaScript modularization.
- Responsive interface design using CSS Grid and Flexbox.
- Lighthouse accessibility testing.
- Project documentation.

### Harsahib Singh

- Last selected city persistence using localStorage.
- Validation of stored city information and coordinates.
- Favourite city counter implementation.
- Clear-all-favourites functionality with confirmation.
- Manual weather refresh functionality.
- Integration of additional features into the existing HTML and JavaScript.
- Improvements to data persistence and user interaction.

### Joint contributions

- Project planning and feature selection.
- Reviewing and improving the application.
- Collaborative debugging and functionality testing.
- GitHub collaboration.
- Project demonstration and final review.

## GitHub repository

https://github.com/jobanpreet1835/kelowna-weather-planner

## Live website

https://jobanpreet1835.github.io/kelowna-weather-planner/