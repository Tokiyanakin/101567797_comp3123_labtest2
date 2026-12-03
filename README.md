# Weather Desk

COMP 3123 Lab Test 2. Search for a city to see its current temperature, conditions, and local weather details. The app starts with Toronto. When several places share a name, it uses the first match returned by the geocoding API.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Vite prints the local URL.

## API used

This lab uses Open-Meteo as its alternate public API. The Geocoding API turns a city name into coordinates. The Forecast API returns current conditions and today's low and high. Temperatures are in Celsius. No API key is needed.

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

## Hosting

[Open Weather Desk on Vercel](https://weather-desk-comp3123.vercel.app/).

## Screenshots

Toronto weather on first load.

![Toronto weather](screenshots/toronto.png)

Weather after searching for Vancouver.

![Vancouver weather](screenshots/vancouver.png)
