import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchWeather, formatPlace } from './api/weather.js'
import AirQualityCard from './components/AirQualityCard.jsx'
import CitySearch, { QUICK_CITIES } from './components/CitySearch.jsx'
import CurrentWeather from './components/CurrentWeather.jsx'
import HourlyChart from './components/HourlyChart.jsx'
import WeeklyForecast from './components/WeeklyForecast.jsx'

export default function App() {
  const [place, setPlace] = useState(null)
  const [weather, setWeather] = useState(null)
  const [air, setAir] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const activeRequest = useRef(null)

  const loadPlace = useCallback(async (nextPlace) => {
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setLoading(true)
    setError('')

    try {
      const result = await fetchWeather(nextPlace, controller.signal)
      if (!controller.signal.aborted) {
        setPlace(nextPlace)
        setWeather(result.weather)
        setAir(result.air)
      }
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError(requestError.message)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPlace(QUICK_CITIES[0])
    }, 0)
    return () => {
      window.clearTimeout(timeoutId)
      activeRequest.current?.abort()
    }
  }, [loadPlace])

  return (
    <main className="weather-page">
      <header className="topbar">
        <a className="brand" href="#top">jh<span> / weather desk</span></a>
        <span className="data-note">Open-Meteo 데이터</span>
      </header>

      <section className="welcome" id="top">
        <p className="eyebrow">YOUR LOCAL FORECAST</p>
        <h1>하늘의 변화를<br /><span>미리 살펴봐요.</span></h1>
        <CitySearch selectedPlace={place} onChoose={loadPlace} />
        {loading && <p className="message" role="status">선택한 지역의 날씨를 불러오는 중…</p>}
        {error && <p className="message error" role="alert">{error}</p>}
      </section>

      {weather && place && (
        <>
          <p className="selected-location">현재 위치 · {formatPlace(place)}</p>
          <CurrentWeather place={place} weather={weather} />
          <AirQualityCard air={air} unavailable={!air} />

          <section className="forecast-section" aria-labelledby="hourly-title">
            <div className="section-title">
              <div><p className="eyebrow">NEXT 24 HOURS</p><h2 id="hourly-title">시간별 기온</h2></div>
              <span>현지 시간 기준</span>
            </div>
            <HourlyChart hourly={weather.hourly} currentTime={weather.current.time} />
          </section>

          <section className="forecast-section week-section" aria-labelledby="weekly-title">
            <div className="section-title">
              <div><p className="eyebrow">7 DAY FORECAST</p><h2 id="weekly-title">이번 주 예보</h2></div>
              <span>최고 / 최저</span>
            </div>
            <WeeklyForecast daily={weather.daily} />
          </section>
        </>
      )}

      <footer>날씨·대기질 출처: Open-Meteo · 예보는 참고용 정보입니다.</footer>
    </main>
  )
}
