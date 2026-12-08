const PARTICULATE_LEVELS = {
  pm10: [
    { max: 30, label: '좋음', className: 'good' },
    { max: 80, label: '보통', className: 'moderate' },
    { max: 150, label: '나쁨', className: 'bad' },
    { max: Infinity, label: '매우 나쁨', className: 'very-bad' },
  ],
  pm2_5: [
    { max: 15, label: '좋음', className: 'good' },
    { max: 35, label: '보통', className: 'moderate' },
    { max: 75, label: '나쁨', className: 'bad' },
    { max: Infinity, label: '매우 나쁨', className: 'very-bad' },
  ],
}

function classify(value, levels) {
  if (!Number.isFinite(value)) return { label: '정보 없음', className: 'unknown' }
  return levels.find((level) => value <= level.max)
}

function ParticulateMetric({ label, value, unit, levels }) {
  const level = classify(value, levels)
  const displayValue = Number.isFinite(value) ? Math.round(value) : '—'
  return (
    <div className="particulate-metric">
      <span className="metric-label">{label}</span>
      <strong>{displayValue}<small> {unit}</small></strong>
      <span className={`quality-badge ${level.className}`}>{level.label}</span>
    </div>
  )
}

export default function AirQualityCard({ air, unavailable }) {
  return (
    <section className="air-card" aria-labelledby="air-title">
      <div className="air-heading">
        <p className="eyebrow">AIR QUALITY</p>
        <h2 id="air-title">미세먼지</h2>
        <p className="subtle">
          {unavailable
            ? '대기질 API를 사용할 수 없습니다. 날씨 정보는 표시합니다.'
            : '환경부 등급 기준'}
        </p>
      </div>
      {air?.current ? (
        <div className="air-values">
          <ParticulateMetric
            label="초미세먼지 PM2.5"
            value={air.current.pm2_5}
            unit="μg/m³"
            levels={PARTICULATE_LEVELS.pm2_5}
          />
          <ParticulateMetric
            label="미세먼지 PM10"
            value={air.current.pm10}
            unit="μg/m³"
            levels={PARTICULATE_LEVELS.pm10}
          />
        </div>
      ) : (
        <p className="subtle" role="status">대기질 정보를 제공할 수 없습니다.</p>
      )}
    </section>
  )
}
