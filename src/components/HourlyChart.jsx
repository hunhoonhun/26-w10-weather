const CHART_WIDTH = 720
const CHART_HEIGHT = 190
const PADDING = { top: 24, right: 16, bottom: 38, left: 16 }

function formatNumber(value) {
  return Number.isFinite(value) ? Math.round(value) : '—'
}

function selectHours(hourly, currentTime) {
  const times = hourly?.time ?? []
  const start = Math.max(0, times.findIndex((time) => time >= currentTime.slice(0, 13)))
  return times.slice(start, start + 24).map((time, index) => {
    const sourceIndex = start + index
    return {
      time,
      temperature: hourly.temperature_2m[sourceIndex],
      precipitation: hourly.precipitation_probability?.[sourceIndex],
    }
  }).filter((hour) => Number.isFinite(hour.temperature))
}

export default function HourlyChart({ hourly, currentTime }) {
  const hours = selectHours(hourly, currentTime ?? '')
  if (!hours.length) {
    return <p className="subtle">시간별 예보를 불러오지 못했습니다.</p>
  }

  const temperatures = hours.map((hour) => hour.temperature)
  const minimum = Math.min(...temperatures)
  const maximum = Math.max(...temperatures)
  const range = Math.max(maximum - minimum, 1)
  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom
  const points = hours.map((hour, index) => {
    const x = PADDING.left + (index / Math.max(hours.length - 1, 1)) * plotWidth
    const y = PADDING.top + ((maximum - hour.temperature) / range) * plotHeight
    return { ...hour, x, y }
  })
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const labelIndexes = new Set([0, Math.floor(points.length / 2), points.length - 1])

  return (
    <div className="chart-scroll" role="region" aria-label="24시간 기온 차트" tabIndex="0">
      <svg
        className="hourly-chart"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-labelledby="hourly-chart-title hourly-chart-description"
      >
        <title id="hourly-chart-title">앞으로 24시간의 시간별 기온</title>
        <desc id="hourly-chart-description">
          최저 {formatNumber(minimum)}도, 최고 {formatNumber(maximum)}도.
          세부 값은 차트 아래 시간별 표에 표시됩니다.
        </desc>
        <line
          className="chart-baseline"
          x1={PADDING.left}
          x2={CHART_WIDTH - PADDING.right}
          y1={CHART_HEIGHT - PADDING.bottom}
          y2={CHART_HEIGHT - PADDING.bottom}
        />
        <polyline className="chart-line" points={linePoints} />
        {points.map((point) => (
          <circle
            className="chart-point"
            key={point.time}
            cx={point.x}
            cy={point.y}
            r="3"
          />
        ))}
        {points.map((point, index) => (
          labelIndexes.has(index) && (
            <text
              className="chart-label"
              key={`${point.time}-label`}
              x={point.x}
              y={CHART_HEIGHT - 13}
              textAnchor="middle"
            >
              {point.time.slice(11, 16)}
            </text>
          )
        ))}
      </svg>
      <div className="hourly-details">
        {points.map((point) => (
          <div className="hour-detail" key={point.time}>
            <time dateTime={point.time}>{point.time.slice(11, 16)}</time>
            <strong>{formatNumber(point.temperature)}°</strong>
            <span>강수 {Number.isFinite(point.precipitation) ? point.precipitation : '—'}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
