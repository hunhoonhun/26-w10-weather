import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react'

const WEATHER_CODES = {
  0: ['맑음', Sun],
  1: ['대체로 맑음', CloudSun],
  2: ['구름 조금', CloudSun],
  3: ['흐림', Cloud],
  45: ['안개', CloudFog],
  48: ['착빙 안개', CloudFog],
  51: ['약한 이슬비', CloudDrizzle],
  53: ['이슬비', CloudDrizzle],
  55: ['강한 이슬비', CloudDrizzle],
  61: ['약한 비', CloudRain],
  63: ['비', CloudRain],
  65: ['강한 비', CloudRain],
  71: ['약한 눈', CloudSnow],
  73: ['눈', CloudSnow],
  75: ['강한 눈', CloudSnow],
  80: ['소나기', CloudRain],
  81: ['소나기', CloudRain],
  82: ['강한 소나기', CloudRain],
  95: ['뇌우', CloudLightning],
  96: ['우박 동반 뇌우', CloudLightning],
  99: ['강한 뇌우', CloudLightning],
}

export function weatherLabel(code) {
  return WEATHER_CODES[code]?.[0] ?? '날씨 정보'
}

export default function CurrentWeather({ place, weather }) {
  const current = weather.current
  const [condition, Icon] = WEATHER_CODES[current.weather_code] ?? ['날씨 정보', Cloud]
  const daily = weather.daily
  const formatNumber = (value) => Number.isFinite(value) ? Math.round(value) : '—'
  const localClock = (value) => value?.slice(11, 16) ?? '—'

  return (
    <section className="current-card" aria-labelledby="current-title">
      <div className="current-copy">
        <p className="eyebrow">CURRENT CONDITIONS</p>
        <h2 id="current-title">{place.name}</h2>
        <p className="condition">{condition}</p>
        <p className="temperature">{formatNumber(current.temperature_2m)}<span>°</span></p>
        <p className="feels-like">
          체감 {formatNumber(current.apparent_temperature)}° · 습도 {formatNumber(current.relative_humidity_2m)}%
        </p>
      </div>
      <Icon className="weather-symbol" aria-hidden="true" strokeWidth={1.3} />
      <dl className="current-meta">
        <div><dt>풍속</dt><dd>{formatNumber(current.wind_speed_10m)} km/h</dd></div>
        <div><dt>강수량</dt><dd>{formatNumber(current.precipitation)} mm</dd></div>
        <div><dt>일출</dt><dd>{localClock(daily.sunrise?.[0])}</dd></div>
        <div><dt>일몰</dt><dd>{localClock(daily.sunset?.[0])}</dd></div>
      </dl>
    </section>
  )
}
