/**
 * Prayer time calculation — correct astronomical algorithm.
 *
 * Asr fix: the previous code passed the solar altitude angle into
 * hourAngle() which applies -sin(angle), treating it as a depression
 * angle below the horizon. Asr uses solar altitude ABOVE the horizon,
 * so it needs its own hour-angle formula using +sin(alt).
 *
 * Method: University of Islamic Sciences, Karachi
 *   Fajr  18° depression  (matches IslamicFinder / Muslim Pro for BD)
 *   Isha  18° depression
 *   Asr   shadow factor 1 (Shafi / Hanbali / Maliki)
 */

// ── Julian Date ──────────────────────────────────────────────────────────────
function julianDate(date) {
  const Y = date.getFullYear();
  const M = date.getMonth() + 1;
  const D = date.getDate();
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (Y + 4716)) +
    Math.floor(30.6001 * (M + 1)) +
    D +
    B -
    1524.5
  );
}

// ── Core solar position ───────────────────────────────────────────────────────
function solarPosition(date) {
  const d = julianDate(date) - 2451545.0;
  const g = (((357.529 + 0.98560028 * d) % 360) + 360) % 360; // mean anomaly
  const q = (((280.459 + 0.98564736 * d) % 360) + 360) % 360; // mean longitude
  const L =
    (((q + 1.915 * Math.sin(d2r(g)) + 0.02 * Math.sin(d2r(2 * g))) % 360) +
      360) %
    360;
  const e = 23.439 - 0.00000036 * d; // obliquity
  const RA =
    (r2d(Math.atan2(Math.cos(d2r(e)) * Math.sin(d2r(L)), Math.cos(d2r(L)))) /
      15 +
      360) %
    24;
  const Decl = r2d(Math.asin(Math.sin(d2r(e)) * Math.sin(d2r(L)))); // declination °
  const EqT = q / 15 - RA; // equation of time (hours)
  return { Decl, EqT };
}

const d2r = (deg) => (deg * Math.PI) / 180;
const r2d = (rad) => (rad * 180) / Math.PI;

// ── Hour angle for a horizon depression angle (Fajr, Isha, sunrise, Maghrib) ─
function horizonHourAngle(depressionAngle, lat, Decl) {
  const cosH =
    (-Math.sin(d2r(depressionAngle)) -
      Math.sin(d2r(lat)) * Math.sin(d2r(Decl))) /
    (Math.cos(d2r(lat)) * Math.cos(d2r(Decl)));
  if (cosH < -1 || cosH > 1) return null;
  return r2d(Math.acos(cosH)) / 15; // hours from solar noon
}

// ── Hour angle for Asr (solar ALTITUDE angle above horizon) ──────────────────
// This is DIFFERENT from horizonHourAngle — Asr uses +sin(alt), not -sin(depression).
function asrHourAngle(shadowFactor, lat, Decl) {
  // Solar altitude at Asr: acot(shadowFactor + tan(|lat − Decl|))
  const altAngle = r2d(
    Math.atan(1.0 / (shadowFactor + Math.tan(Math.abs(d2r(lat - Decl))))),
  );
  const cosH =
    (Math.sin(d2r(altAngle)) - Math.sin(d2r(lat)) * Math.sin(d2r(Decl))) /
    (Math.cos(d2r(lat)) * Math.cos(d2r(Decl)));
  if (cosH < -1 || cosH > 1) return null;
  return r2d(Math.acos(cosH)) / 15;
}

// ── Pack decimal hours into {h, m, totalMinutes} ─────────────────────────────
function pack(decimalHours) {
  if (decimalHours === null || decimalHours === undefined) return null;
  // Floor to minute precision — no rounding drift
  const totalMins = Math.floor(decimalHours * 60);
  const h = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  return { h, m, totalMinutes: h * 60 + m };
}

// ── Main export ───────────────────────────────────────────────────────────────
export function getPrayerTimes(date, lat, lng, timezone) {
  const { Decl, EqT } = solarPosition(date);

  // Solar noon in local clock time
  const solarNoon = 12 - EqT - lng / 15 + timezone;

  const fajrHA = horizonHourAngle(18, lat, Decl); // Karachi: 18°
  const sunriseHA = horizonHourAngle(0.833, lat, Decl); // std refraction + solar disc
  const asrHA = asrHourAngle(1, lat, Decl); // shadow factor 1 = Shafi/Maliki/Hanbali
  const maghribHA = horizonHourAngle(0.833, lat, Decl); // same as sunrise
  const ishaHA = horizonHourAngle(18, lat, Decl); // Karachi: 18°

  return {
    fajr: pack(fajrHA !== null ? solarNoon - fajrHA : null),
    sunrise: pack(sunriseHA !== null ? solarNoon - sunriseHA : null),
    dhuhr: pack(solarNoon),
    asr: pack(asrHA !== null ? solarNoon + asrHA : null),
    maghrib: pack(maghribHA !== null ? solarNoon + maghribHA : null),
    isha: pack(ishaHA !== null ? solarNoon + ishaHA : null),
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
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
  return { h: Math.floor(diff / 60), m: diff % 60, totalMinutes: diff };
}

// ── City list ─────────────────────────────────────────────────────────────────
// tz = standard UTC offset (non-DST). For DST cities (London, New York) the
// app uses getTimezoneOffset() at runtime for GPS locations, which handles DST.
export const CITIES = [
  { name: "Chattogram", lat: 22.3569, lng: 91.7832, tz: 6 },
  { name: "Dhaka", lat: 23.8103, lng: 90.4125, tz: 6 },
  { name: "Mecca", lat: 21.3891, lng: 39.8579, tz: 3 },
  { name: "Medina", lat: 24.5247, lng: 39.5692, tz: 3 },
  { name: "Cairo", lat: 30.0444, lng: 31.2357, tz: 2 },
  { name: "Istanbul", lat: 41.0082, lng: 28.9784, tz: 3 },
  { name: "Karachi", lat: 24.8607, lng: 67.0011, tz: 5 },
  { name: "London", lat: 51.5074, lng: -0.1278, tz: 0 },
  { name: "New York", lat: 40.7128, lng: -74.006, tz: -5 },
  { name: "Jakarta", lat: -6.2088, lng: 106.8456, tz: 7 },
  { name: "Kuala Lumpur", lat: 3.139, lng: 101.6869, tz: 8 },
  { name: "Dubai", lat: 25.2048, lng: 55.2708, tz: 4 },
];
