import { useState } from 'react'
import './App.css'

type CurrentWeather = {
  interval: number
  relative_humidity_2m: number
  temperature_2m: number
  time: string
  wind_speed_10m: number
  weather_code: number
}

type WeatherData = {
  current: CurrentWeather
}

type CityLocation = {
  name: string
  latitude: number
  longitude: number
  country: string
  admin1?: string
}

type GeocodingResponse = {
  results: CityLocation[]
}


function App() {
  
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState("")
  const [city, setCity] = useState("")
  const [locations, setLocations] = useState<CityLocation[]>([])
  const [selectedCity, setSelectedCity] = useState<CityLocation | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  async function getWeather() {

    if (!selectedCity) return
    setLoading(true)
    setError("")

    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      )
      if (!response.ok) {
        throw new Error("Failed to fetch weather")
      }

      const data = await response.json()
      setWeather(data)
      console.log(data)

    } catch {
        setError("Failed to fetch weather. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function getCityCoordinates() {

    if (!city.trim()) return

    setSearchLoading(true)
    setSearchError("")
    setHasSearched(false)

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=5&language=en&format=json`
      )

      if (!response.ok) {
        throw new Error("Failed to search cities")
      }
      const data: GeocodingResponse = await response.json()
      setLocations(data.results ?? [])
    } 

    catch {
      setSearchError("Failed to search for cities. Please try again.")
    } 
    
    finally {
      setHasSearched(true)
      setSearchLoading(false)
    }
  }

  function getWeatherDescription(code: number) {
    if (code === 0) return "Clear sky"
    if (code >= 1 && code <= 3) return "Partly cloudy"
    if (code >= 45 && code <= 48) return "Fog"
    if (code >= 51 && code <= 57) return "Drizzle"
    if (code >= 61 && code <= 67) return "Rain"
    if (code >= 71 && code <= 77) return "Snow"
    if (code >= 80 && code <= 82) return "Rain showers"
    if (code >= 95 && code <= 99) return "Thunderstorm"

    return "Unknown conditions"
  }

  return (
    <div className='dashboard'>
      <header className='dashboard-header'>
        <h1>Weather Dashboard</h1>
        <p>Check current weather and condition for any city.</p>
      </header>
      <div className="search-group">
          <input
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value)
              setLocations([])
              setHasSearched(false)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                getCityCoordinates()
              }
            }}
            placeholder="Enter city name"
          />

          <button onClick={getCityCoordinates}>
            Search City
          </button>
      </div>

      {!selectedCity && !searchLoading && locations.length === 0 && !hasSearched &&  (
        <div className="empty-state">
          <h2>Check the weather</h2>
          <p>Search for a city and select a result to view its current weather.</p>
        </div>
      )}
      
      {locations.map((location) => (
        <p
          className="city-result"
          key={`${location.name}-${location.latitude}`}
          onClick={() => {
            setSelectedCity(location)
            setLocations([])
            setHasSearched(false)
            setWeather(null)
          }}
        >
          {location.name}, {location.admin1}, {location.country}
        </p>
      ))}
      {selectedCity && <p>{selectedCity.name}</p>}
      {searchLoading && <p>Searching cities...</p>}
      {searchError && <p>{searchError}</p>}
      {locations.length === 0 && hasSearched && (<p>No matching cities found</p>)}

      <button 
        onClick={getWeather}
        disabled={!selectedCity || loading}>
        Get Weather
      </button>

      {loading && <p className="loading-message">Loading weather...</p>}
      {error && <p>{error}</p>}

      {weather && !loading && selectedCity && (
        <section className="weather-section">
          <h2>{selectedCity.name}</h2>
          <p className="weather-time">
            Last updated: {new Date(weather.current.time).toLocaleString()}
          </p>

          <div className="weather-grid">
            <div className="weather-card">
              <p>Temperature</p>
              <h3>{weather.current.temperature_2m}°C</h3>
              <p className='weather-condition'>
                {getWeatherDescription(weather.current.weather_code)}
              </p>
            </div>

            <div className="weather-card">
              <p>Humidity</p>
              <h3>{weather.current.relative_humidity_2m}%</h3>
            </div>

            <div className="weather-card">
              <p>Wind Speed</p>
              <h3>{weather.current.wind_speed_10m} km/h</h3>
            </div>
          </div>

          <button
            className='refresh-button'
            onClick={getWeather}
            disabled={loading}
          >
            Refresh Weather
          </button>
        </section>
      )}
    </div>
  )
}

export default App
