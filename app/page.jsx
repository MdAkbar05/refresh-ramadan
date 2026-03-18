"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getPrayerTimes,
  fmt12,
  countdownFrom,
  nowTotalMinutes,
  CITIES,
} from "@/lib/prayer";
import PrayerCard from "@/components/PrayerCard";
import FastingProgress from "@/components/FastingProgress";
import PrayerTable from "@/components/PrayerTable";
import LocationPicker from "@/components/LocationPicker";

// 5 prayer keys (excludes sunrise)
const PRAYER_KEYS_ORDERED = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export default function HomePage() {
  const [location, setLocation] = useState(CITIES[0]); // Chattogram
  const [times, setTimes] = useState(null);
  const [tick, setTick] = useState(0);
  const [showPicker, setShowPicker] = useState(false);
  const [dateLabel, setDateLabel] = useState("");
  const [clockLabel, setClockLabel] = useState("");

  // Tick every second
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Recalculate prayer times when location or day changes
  useEffect(() => {
    const now = new Date();
    const t = getPrayerTimes(now, location.lat, location.lng, location.tz);
    setTimes(t);
  }, [location, new Date().toDateString(), tick && new Date().getDate()]);

  // Update clock labels on tick
  useEffect(() => {
    const now = new Date();
    setDateLabel(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    );
    setClockLabel(
      now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    );
  }, [tick]);

  const currentMin = nowTotalMinutes();

  // Countdowns
  const sehriCD = times?.fajr
    ? countdownFrom(times.fajr.totalMinutes)
    : { h: 0, m: 0 };
  const iftarCD = times?.maghrib
    ? countdownFrom(times.maghrib.totalMinutes)
    : { h: 0, m: 0 };

  // Next prayer
  const nextKey = PRAYER_KEYS_ORDERED.reduce((best, key) => {
    if (!times?.[key]) return best;
    const diff = (times[key].totalMinutes - currentMin + 1440) % 1440;
    if (best === null) return key;
    const bestDiff = (times[best].totalMinutes - currentMin + 1440) % 1440;
    return diff < bestDiff ? key : best;
  }, null);

  return (
    <>
      {/* Fixed starfield */}
      <div className="starfield" aria-hidden="true" />

      <main className="relative z-10 min-h-screen pb-16">
        <div className="max-w-md mx-auto px-4">
          {/* ── Header ── */}
          <header className="pt-8 pb-4 flex items-start justify-between">
            <div>
              <h1
                className="font-cinzel text-4xl font-black tracking-[0.15em] text-amber-300"
                style={{ textShadow: "0 0 30px rgba(245,158,11,0.5)" }}
              >
                REFRESH
              </h1>
              <p className="text-[10px] tracking-[0.35em] text-slate-500 uppercase mt-1">
                Ramadan Companion
              </p>
            </div>

            <button
              onClick={() => setShowPicker(true)}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/9 border border-white/8 rounded-full pl-3 pr-4 py-2 mt-1 transition-all group"
            >
              <svg
                className="w-3.5 h-3.5 text-amber-400 shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
              <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
                {location.name}
              </span>
              <svg
                className="w-3 h-3 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </header>

          {/* ── Date & Clock ── */}
          <div className="text-center mb-6 fade-up">
            <p className="text-slate-400 text-sm">{dateLabel}</p>
            <p className="font-cinzel text-white/30 text-xs tracking-widest mt-1 tabular-nums">
              {clockLabel}
            </p>
          </div>

          {/* ── Sehri + Iftar Cards ── */}
          <div className="grid grid-cols-2 gap-3 mb-4 fade-up fade-up-1">
            <PrayerCard
              type="sehri"
              time={fmt12(times?.fajr)}
              countdown={sehriCD}
            />
            <PrayerCard
              type="iftar"
              time={fmt12(times?.maghrib)}
              countdown={iftarCD}
            />
          </div>

          {/* ── Fasting Progress ── */}
          <div className="mb-4">
            <FastingProgress
              sehriMinutes={times?.fajr?.totalMinutes ?? 0}
              iftarMinutes={times?.maghrib?.totalMinutes ?? 0}
              currentMinutes={currentMin}
              fmt12Sehri={fmt12(times?.fajr)}
              fmt12Iftar={fmt12(times?.maghrib)}
            />
          </div>

          {/* ── Next Prayer Banner ── */}
          {nextKey && times?.[nextKey] && (
            <div
              className="glass mb-4 p-4 flex items-center justify-between fade-up fade-up-4
              border-emerald-500/20 bg-emerald-950/20"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-emerald-500 mb-1">
                  Next Prayer
                </p>
                <p className="font-cinzel text-lg font-semibold text-white capitalize">
                  {nextKey === "fajr"
                    ? "🌙"
                    : nextKey === "dhuhr"
                      ? "☀️"
                      : nextKey === "asr"
                        ? "🌤️"
                        : nextKey === "maghrib"
                          ? "🌇"
                          : "🌃"}{" "}
                  {nextKey.charAt(0).toUpperCase() + nextKey.slice(1)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {fmt12(times[nextKey])}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1">
                  In
                </p>
                <p className="font-cinzel text-2xl font-bold text-emerald-300 tabular-nums">
                  {(() => {
                    const diff =
                      (times[nextKey].totalMinutes - currentMin + 1440) % 1440;
                    return `${Math.floor(diff / 60)}h ${String(diff % 60).padStart(2, "0")}m`;
                  })()}
                </p>
              </div>
            </div>
          )}

          {/* ── Prayer Times Table ── */}
          <PrayerTable
            times={times}
            fmt12={fmt12}
            nextKey={nextKey}
            currentMinutes={currentMin}
          />

          {/* ── Footer ── */}
          <p className="text-center text-[10px] text-slate-600 mt-8 tracking-wider">
            Times calculated using MWL method · {location.name}
          </p>
        </div>
      </main>

      {/* Location Picker Modal */}
      {showPicker && (
        <LocationPicker
          current={location}
          onSelect={setLocation}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  );
}
