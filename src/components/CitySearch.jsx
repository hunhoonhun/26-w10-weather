import { useEffect, useState } from 'react'
import { formatPlace, searchCities } from '../api/weather.js'

export const QUICK_CITIES = [
  { id: 'seoul-gangseo', name: '서울 강서', admin1: '서울', country: '대한민국', latitude: 37.5509, longitude: 126.8495 },
  { id: 'seoul-city-hall', name: '서울 시청', admin1: '서울', country: '대한민국', latitude: 37.5663, longitude: 126.9779 },
  { id: 'incheon', name: '인천', admin1: '인천', country: '대한민국', latitude: 37.4563, longitude: 126.7052 },
  { id: 'busan', name: '부산', admin1: '부산', country: '대한민국', latitude: 35.1796, longitude: 129.0756 },
  { id: 'daegu', name: '대구', admin1: '대구', country: '대한민국', latitude: 35.8714, longitude: 128.6014 },
  { id: 'daejeon', name: '대전', admin1: '대전', country: '대한민국', latitude: 36.3504, longitude: 127.3845 },
  { id: 'gwangju', name: '광주', admin1: '광주', country: '대한민국', latitude: 35.1595, longitude: 126.8526 },
  { id: 'jeju', name: '제주', admin1: '제주특별자치도', country: '대한민국', latitude: 33.4996, longitude: 126.5312 },
]

export default function CitySearch({ selectedPlace, onChoose }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      return undefined
    }

    const controller = new AbortController()
    const timeoutId = window.setTimeout(async () => {
      setStatus('검색 중…')
      try {
        const places = await searchCities(trimmed, controller.signal)
        setResults(places)
        setStatus(places.length ? '' : '검색 결과가 없습니다. 도시 이름을 확인해 주세요.')
      } catch (error) {
        if (error.name !== 'AbortError') {
          setResults([])
          setStatus(error.message)
        }
      }
    }, 400)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query])

  function choose(place) {
    setQuery('')
    setResults([])
    setStatus('')
    onChoose(place)
  }

  return (
    <section className="city-search" aria-label="도시 선택">
      <p className="eyebrow">CHOOSE YOUR CITY</p>
      <div className="quick-cities" aria-label="주요 도시">
        {QUICK_CITIES.map((city) => {
          const isSelected =
            selectedPlace &&
            Math.abs(selectedPlace.latitude - city.latitude) < 0.02 &&
            Math.abs(selectedPlace.longitude - city.longitude) < 0.02
          return (
            <button
              className={isSelected ? 'city-chip selected' : 'city-chip'}
              type="button"
              key={city.id}
              aria-pressed={Boolean(isSelected)}
              onClick={() => choose(city)}
            >
              {city.name}
            </button>
          )
        })}
      </div>
      <label className="sr-only" htmlFor="city-search">도시 검색</label>
      <input
        id="city-search"
        className="city-input"
        type="search"
        name="city"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setResults([])
          setStatus('')
        }}
        placeholder="다른 도시 검색 (예: 강릉, Tokyo)"
        autoComplete="off"
        maxLength={80}
      />
      {status && <p className="search-status" role="status">{status}</p>}
      {results.length > 0 && (
        <ul className="search-results" aria-label="도시 검색 결과">
          {results.map((place) => (
            <li key={`${place.id}-${place.latitude}-${place.longitude}`}>
              <button type="button" onClick={() => choose(place)}>
                {formatPlace(place)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
