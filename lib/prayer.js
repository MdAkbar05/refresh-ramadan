/**
 * Prayer time calculations using astronomical algorithms.
 * Muslim World League (MWL) method: Fajr 18°, Isha 17°
 * No external dependencies.
 */

function toJulianDate(date) {
  const Y = date.getFullYear();
  const M = date.getMonth() + 1;
  const D = date.getDate();

  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);

  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;
}

function calcPrayerTimes(date, lat, lng, timezone) {
  const FAJR_ANGLE = 18;
  const ISHA_ANGLE = 17;

  const JD = toJulianDate(date);
  const D = JD - 2451545.0;

  const g = ((357.529 + 0.98560028 * D) % 360 + 360) % 360;
  const q = ((280.459 + 0.98564736 * D) % 360 + 360) % 360;
  const L =
    ((q +
      1.915 * Math.sin((g * Math.PI) / 180) +
      0.02 * Math.sin((2 * g * Math.PI) / 180)) %
      360 +
      360) %
    360;

  const e = 23.439 - 0.00000036 * D;
  const RA =
    ((Math.atan2(
      Math.cos((e * Math.PI) / 180) * Math.sin((L * Math.PI) / 180),
      Math.cos((L * Math.PI) / 180)
    ) *
      180) /
      Math.PI /
      15 +
      360) %
    24;

  const Decl =
    (Math.asin(
      Math.sin((e * Math.PI) / 180) * Math.sin((L * Math.PI) / 180)
    ) *
      180) /
    Math.PI;

  const EqT = q / 15 - RA;
  const Noon = 12 - EqT - lng / 15 + timezone;

  const angleTime = (angle) => {
    const cosVal =
      (-Math.sin((angle * Math.PI) / 180) -
        Math.sin((lat * Math.PI) / 180) * Math.sin((Decl * Math.PI) / 180)) /
      (Math.cos((lat * Math.PI) / 180) * Math.cos((Decl * Math.PI) / 180));
    if (cosVal < -1 || cosVal > 1) return null;
    return (Math.acos(cosVal) * 180) / Math.PI / 15;
  };

  const asrTime = () => {
    const angle =
      (Math.atan(
        1 / (1 + Math.tan(Math.abs(((lat - Decl) * Math.PI) / 180)))
      ) *
        180) /
      Math.PI;
    return angleTime(angle);
  };

  const pack = (hours) => {
    if (hours === null) return null;
    const totalMinutes = Math.round(hours * 60);
    return {
      h: Math.floor(totalMinutes / 60) % 24,
      m: totalMinutes % 60,
      totalMinutes: (Math.floor(totalMinutes / 60) % 24) * 60 + (totalMinutes % 60),
    };
  };

  const fajrT = angleTime(FAJR_ANGLE);
  const ishaT = angleTime(ISHA_ANGLE);
  const sunriseT = angleTime(0.833);
  const asrT = asrTime();
  const maghribT = angleTime(0.833);

  return {
    fajr: pack(fajrT !== null ? Noon - fajrT : null),
    sunrise: pack(sunriseT !== null ? Noon - sunriseT : null),
    dhuhr: pack(Noon),
    asr: pack(asrT !== null ? Noon + asrT : null),
    maghrib: pack(maghribT !== null ? Noon + maghribT : null),
    isha: pack(ishaT !== null ? Noon + ishaT : null),
  };
}

export function getPrayerTimes(date, lat, lng, timezone) {
  return calcPrayerTimes(date, lat, lng, timezone);
}

export function fmt12(t) {
  if (!t) return "--:--";
  const h = t.h % 12 || 12;
  const m = String(t.m).padStart(2, "0");
  const ampm = t.h < 12 ? "AM" : "PM";
  return `${h}:${m} ${ampm}`;
}

export function nowTotalMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

export function countdownFrom(targetMinutes) {
  const now = nowTotalMinutes();
  let diff = targetMinutes - now;
  if (diff <= 0) diff += 1440;
  return {
    h: Math.floor(diff / 60),
    m: diff % 60,
    totalMinutes: diff,
  };
}

export const CITIES = [
  { name: "Chattogram", lat: 22.3569, lng: 91.7832, tz: 6 },
  { name: "Dhaka", lat: 23.8103, lng: 90.4125, tz: 6 },
  { name: "Mecca", lat: 21.3891, lng: 39.8579, tz: 3 },
  { name: "Medina", lat: 24.5247, lng: 39.5692, tz: 3 },
  { name: "Cairo", lat: 30.0444, lng: 31.2357, tz: 2 },
  { name: "Istanbul", lat: 41.0082, lng: 28.9784, tz: 3 },
  { name: "Karachi", lat: 24.8607, lng: 67.0011, tz: 5 },
  { name: "London", lat: 51.5074, lng: -0.1278, tz: 0 },
  { name: "New York", lat: 40.7128, lng: -74.0060, tz: -5 },
  { name: "Jakarta", lat: -6.2088, lng: 106.8456, tz: 7 },
  { name: "Kuala Lumpur", lat: 3.1390, lng: 101.6869, tz: 8 },
  { name: "Dubai", lat: 25.2048, lng: 55.2708, tz: 4 },
];
