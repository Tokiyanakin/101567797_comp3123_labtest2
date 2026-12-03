const currentFields = 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,pressure_msl,cloud_cover,visibility';

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('The weather service is unavailable. Try again.');
  return response.json();
}

export async function getWeather(city, signal) {
  const search = new URLSearchParams({ name: city, count: '1', language: 'en' });
  const locations = await getJson('https://geocoding-api.open-meteo.com/v1/search?' + search, signal);
  const place = locations.results?.[0];
  if (!place) throw new Error('City not found. Check the spelling and try again.');

  const query = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: currentFields,
    daily: 'temperature_2m_min,temperature_2m_max',
    forecast_days: '1',
    timezone: 'auto'
  });
  const weather = await getJson('https://api.open-meteo.com/v1/forecast?' + query, signal);
  return { place, ...weather };
}

export function describeWeather(code, isDay) {
  if (code === 0) return ['Clear sky', isDay ? '☀️' : '🌙'];
  if (code === 1 || code === 2) return ['Partly cloudy', '🌤️'];
  if (code === 3) return ['Overcast', '☁️'];
  if (code === 45 || code === 48) return ['Fog', '🌫️'];
  if (code >= 95) return ['Thunderstorm', '⛈️'];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ['Snow', '🌨️'];
  if ([56, 57, 66, 67].includes(code)) return ['Freezing precipitation', '🌧️'];
  if (code >= 51 && code <= 55) return ['Drizzle', '🌦️'];
  if (code >= 61 && code <= 82) return ['Rain', '🌧️'];
  return ['Conditions unavailable', '🌡️'];
}
