import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react'

const ICONS = {
  0: Sun,
  1: CloudSun,
  2: CloudSun,
  3: Cloud,
  45: CloudFog,
  48: CloudFog,
  51: CloudDrizzle,
  53: CloudDrizzle,
  55: CloudDrizzle,
  61: CloudRain,
  63: CloudRain,
  65: CloudRain,
  71: CloudSnow,
  73: CloudSnow,
  75: CloudSnow,
  80: CloudRain,
  81: CloudRain,
  82: CloudRain,
  95: CloudLightning,
  96: CloudLightning,
  99: CloudLightning,
}

const LABELS = {
  0: '맑음',
  1: '대체로 맑음',
  2: '구름 조금',
  3: '흐림',
  45: '안개',
  48: '착빙 안개',
  51: '약한 이슬비',
  53: '이슬비',
  55: '강한 이슬비',
  61: '약한 비',
  63: '비',
  65: '강한 비',
  71: '약한 눈',
  73: '눈',
  75: '강한 눈',
  80: '소나기',
  81: '소나기',
  82: '강한 소나기',
  95: '뇌우',
  96: '우박 동반 뇌우',
  99: '강한 뇌우',
}

function formatDate(date, index) {
  if (index === 0) return '오늘'
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'numeric',
    day: 'numeric',
  }).format(new Date(`${date}T00:00:00Z`))
}

export default function WeeklyForecast({ daily }) {
  const rows = daily?.time ?? []
  const values = rows.map((date, index) => ({
    date,
    code: daily.weather_code[index],
    low: daily.temperature_2m_min[index],
    high: daily.temperature_2m_max[index],
  }))
  const minimum = Math.min(...values.map((day) => day.low).filter(Number.isFinite))
  const maximum = Math.max(...values.map((day) => day.high).filter(Number.isFinite))
  const span = Math.max(maximum - minimum, 1)

  return (
    <div className="daily-list">
      {values.map((day, index) => {
        const Icon = ICONS[day.code] ?? Cloud
        const left = Number.isFinite(day.low) ? ((day.low - minimum) / span) * 100 : 0
        const width = Number.isFinite(day.high) && Number.isFinite(day.low)
          ? Math.max(((day.high - day.low) / span) * 100, 4)
          : 0
        return (
          <article className="daily-row" key={day.date}>
            <time dateTime={day.date}>{formatDate(day.date, index)}</time>
            <span className="daily-condition">
              <Icon aria-hidden="true" size={18} />
              {LABELS[day.code] ?? '날씨 정보'}
            </span>
            <div className="temp-range">
              <span>{Number.isFinite(day.low) ? Math.round(day.low) : '—'}°</span>
              <span className="range-track" aria-hidden="true">
                <i style={{ left: `${left}%`, width: `${width}%` }} />
              </span>
              <strong>{Number.isFinite(day.high) ? Math.round(day.high) : '—'}°</strong>
            </div>
          </article>
        )
      })}
    </div>
  )
}
