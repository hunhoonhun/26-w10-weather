const KOREAN_CITY_ALIASES = new Map([
  ['서울', 'Seoul'],
  ['서울특별시', 'Seoul'],
  ['부산', 'Busan'],
  ['인천', 'Incheon'],
  ['대구', 'Daegu'],
  ['대전', 'Daejeon'],
  ['광주', 'Gwangju'],
  ['울산', 'Ulsan'],
  ['제주', 'Jeju City'],
  ['수원', 'Suwon'],
  ['강릉', 'Gangneung'],
  ['청주', 'Cheongju'],
  ['전주', 'Jeonju'],
  ['춘천', 'Chuncheon'],
])

async function getJson(url, signal) {
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`날씨 서비스가 응답하지 않습니다. (${response.status})`)
  }
  return response.json()
}

export function formatPlace(place) {
  return [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', ')
}

export async function searchCities(query, signal) {
  const trimmed = query.trim()
  const searchTerm = KOREAN_CITY_ALIASES.get(trimmed) ?? trimmed
  const params = new URLSearchParams({
    name: searchTerm,
    count: '8',
    language: 'ko',
    format: 'json',
  })
  const data = await getJson(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`,
    signal,
  )
  return data.results ?? []
}

export async function fetchWeather(place, signal) {
  const location = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: 'auto',
  })
  const weatherParams = new URLSearchParams({
    ...Object.fromEntries(location),
    forecast_days: '7',
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
  })
  const airParams = new URLSearchParams({
    ...Object.fromEntries(location),
    current: 'pm10,pm2_5',
  })

  const [weatherResult, airResult] = await Promise.allSettled([
    getJson(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, signal),
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams}`, signal),
  ])
  if (weatherResult.status === 'rejected') throw weatherResult.reason

  return {
    weather: weatherResult.value,
    air: airResult.status === 'fulfilled' ? airResult.value : null,
  }
}
