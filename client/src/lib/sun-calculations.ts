export interface SunPosition {
  azimuth: number;
  elevation: number;
}

export function calculateSunPosition(lat: number, lng: number, date: Date): SunPosition {
  const rad = Math.PI / 180;
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  
  // Solar declination
  const declination = 23.45 * Math.sin(rad * (360 * (284 + dayOfYear) / 365));
  
  // Hour angle
  const timeDecimal = date.getHours() + date.getMinutes() / 60;
  const hourAngle = 15 * (timeDecimal - 12);
  
  // Sun elevation
  const elevation = Math.asin(
    Math.sin(rad * declination) * Math.sin(rad * lat) +
    Math.cos(rad * declination) * Math.cos(rad * lat) * Math.cos(rad * hourAngle)
  ) / rad;
  
  // Sun azimuth
  const azimuth = Math.atan2(
    Math.sin(rad * hourAngle),
    Math.cos(rad * hourAngle) * Math.sin(rad * lat) - Math.tan(rad * declination) * Math.cos(rad * lat)
  ) / rad;
  
  return {
    azimuth: (azimuth + 360) % 360,
    elevation: Math.max(0, elevation)
  };
}

export function getSunriseSunsetTimes(lat: number, lng: number, date: Date): { sunrise: Date; sunset: Date } {
  const rad = Math.PI / 180;
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  
  const declination = 23.45 * Math.sin(rad * (360 * (284 + dayOfYear) / 365));
  const hourAngle = Math.acos(-Math.tan(rad * lat) * Math.tan(rad * declination));
  
  const sunriseHour = 12 - (hourAngle / rad) / 15;
  const sunsetHour = 12 + (hourAngle / rad) / 15;
  
  const sunrise = new Date(date);
  sunrise.setHours(Math.floor(sunriseHour), (sunriseHour % 1) * 60, 0, 0);
  
  const sunset = new Date(date);
  sunset.setHours(Math.floor(sunsetHour), (sunsetHour % 1) * 60, 0, 0);
  
  return { sunrise, sunset };
}

export function getSunIcon(sunPosition: SunPosition): string {
  if (sunPosition.elevation < 0) return "🌙";
  if (sunPosition.elevation < 6) return "🌅";
  if (sunPosition.elevation < 12) return "🌄";
  return "☀️";
}
