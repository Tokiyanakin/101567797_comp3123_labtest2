import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BehaviorSubject } from 'rxjs';
import { describeWeather, getWeather } from './weather.js';
import './style.css';

const citySearch = new BehaviorSubject('Toronto');

function WeatherResults({ weather }) {
  const { place, current, daily } = weather;
  const [condition, icon] = describeWeather(current.weather_code, current.is_day);
  const region = [place.admin1, place.country].filter(Boolean).join(', ');

  return (
    <section className="weather" aria-label="Current weather">
      <div className="conditions">
        <p className="label">Current conditions</p>
        <h2>{place.name}</h2>
        <p className="region">{region}</p>
        <div className="reading">
          <strong>{Math.round(current.temperature_2m)}°C</strong>
          <span className="icon" aria-hidden="true">{icon}</span>
        </div>
        <p className="condition">{condition}</p>
        <p className="local-time">Local time {current.time.replace('T', ' · ')}</p>
      </div>
      <dl className="details">
        <div><dt>Feels like</dt><dd>{Math.round(current.apparent_temperature)}°C</dd></div>
        <div><dt>Today’s low / high</dt><dd>{Math.round(daily.temperature_2m_min[0])}° / {Math.round(daily.temperature_2m_max[0])}°C</dd></div>
        <div><dt>Humidity</dt><dd>{current.relative_humidity_2m}%</dd></div>
        <div><dt>Wind speed</dt><dd>{current.wind_speed_10m} km/h</dd></div>
        <div><dt>Pressure</dt><dd>{current.pressure_msl} hPa</dd></div>
        <div><dt>Cloud cover</dt><dd>{current.cloud_cover}%</dd></div>
        <div><dt>Visibility</dt><dd>{(current.visibility / 1000).toFixed(1)} km</dd></div>
      </dl>
    </section>
  );
}

function App() {
  const [input, setInput] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let request;
    const subscription = citySearch.subscribe(async (city) => {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      setLoading(true);
      setError('');
      setWeather(null);

      try {
        setWeather(await getWeather(city, controller.signal));
      } catch (failure) {
        if (controller.signal.aborted) return;
        setError(failure instanceof TypeError ? 'Could not connect to the weather service. Try again.' : failure.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      request?.abort();
    };
  }, []);

  function search(event) {
    event.preventDefault();
    const city = input.trim();
    if (city) citySearch.next(city);
  }

  return (
    <main>
      <header>
        <h1>Weather Desk</h1>
        <p>Current weather by city</p>
      </header>
      <form onSubmit={search}>
        <label htmlFor="city">City name</label>
        <div className="search">
          <input id="city" value={input} onChange={(event) => setInput(event.target.value)} placeholder="e.g. Vancouver" required />
          <button disabled={!input.trim()}>Search</button>
        </div>
      </form>
      {loading && <p className="message" role="status">Loading weather…</p>}
      {error && <p className="message" role="alert">{error}</p>}
      {weather && <WeatherResults weather={weather} />}
      <footer>Weather data from <a href="https://open-meteo.com/">Open-Meteo</a></footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
