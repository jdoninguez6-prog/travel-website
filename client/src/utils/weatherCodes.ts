import sunIcon from '../images/weather/sun.svg'
import cloudIcon from '../images/weather/cloud.svg'
import rainIcon from '../images/weather/rain.svg'
import snowIcon from '../images/weather/snow.svg'
import stormIcon from '../images/weather/storm.svg'
import fogIcon from '../images/weather/fog.svg'

interface WeatherLook {
  label: string
  icon: string
}

export function getWeatherLook(code: number): WeatherLook {
  if (code === 0) return { label: 'Despejado', icon: sunIcon }
  if (code === 1) return { label: 'Mayormente despejado', icon: sunIcon }
  if (code === 2) return { label: 'Parcialmente nublado', icon: cloudIcon }
  if (code === 3) return { label: 'Nublado', icon: cloudIcon }
  if (code === 45 || code === 48) return { label: 'Niebla', icon: fogIcon }
  if (code >= 51 && code <= 57) return { label: 'Llovizna', icon: rainIcon }
  if (code >= 61 && code <= 67) return { label: 'Lluvia', icon: rainIcon }
  if (code >= 71 && code <= 77) return { label: 'Nieve', icon: snowIcon }
  if (code >= 80 && code <= 82) return { label: 'Chubascos', icon: rainIcon }
  if (code === 85 || code === 86) return { label: 'Chubascos de nieve', icon: snowIcon }
  if (code >= 95) return { label: 'Tormenta', icon: stormIcon }
  return { label: 'Variable', icon: cloudIcon }
}

export function formatTemperature(value: number): string {
  return `${Math.round(value)}°`
}
