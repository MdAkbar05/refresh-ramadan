"use client";

import { useState } from "react";
import { CITIES } from "@/lib/prayer";

export default function LocationPicker({ current, onSelect, onClose }) {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  const handleGeo = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setGeoLoading(true);
    setGeoError("");

    // Safety-net: if the browser API never fires at all, stop spinning
    const safetyTimer = setTimeout(() => {
      setGeoLoading(false);
      setGeoError("Location request timed out. Please choose a city below.");
    }, 12000);

    navigator.geolocation.getCurrentPosition(
      // SUCCESS
      (pos) => {
        clearTimeout(safetyTimer);
        const tz = -new Date().getTimezoneOffset() / 60;
        onSelect({
          name: "My Location",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tz,
        });
        setGeoLoading(false);
        onClose();
      },
      // ERROR
      (err) => {
        clearTimeout(safetyTimer);
        setGeoLoading(false);
        if (err.code === 1) {
          setGeoError("Location permission denied. Please allow access in your browser settings, or choose a city below.");
        } else if (err.code === 2) {
          setGeoError("Location signal unavailable. Please choose a city below.");
        } else {
          setGeoError("Could not detect location. Please choose a city below.");
        }
      },
      // OPTIONS — the critical fix
      {
        enableHighAccuracy: false, // city-level is enough; avoids slow GPS wait
        timeout: 10000,            // give up after 10 s
        maximumAge: 300000,        // accept a cached position up to 5 min old
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-[#0d1228] border-t border-white/10 rounded-t-3xl p-6 pb-12 z-10 shadow-2xl">
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

        <div className="flex items-center justify-between mb-5">
          <h2 className="font-cinzel text-lg font-bold tracking-widest text-amber-300">
            Choose Location
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        <button
          onClick={handleGeo}
          disabled={geoLoading}
          className="w-full flex items-center gap-3 bg-indigo-950/60 hover:bg-indigo-900/50 disabled:opacity-60 disabled:cursor-not-allowed border border-indigo-500/30 hover:border-indigo-400/50 rounded-2xl px-4 py-3.5 mb-3 transition-all group"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
            {geoLoading ? (
              <svg className="w-4 h-4 text-indigo-300 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-indigo-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
              </svg>
            )}
          </div>
          <div className="text-left">
            <span className="text-indigo-200 text-sm font-medium group-hover:text-white transition-colors block">
              {geoLoading ? "Detecting your location…" : "Use My Current Location"}
            </span>
            {geoLoading && (
              <span className="text-indigo-400/60 text-xs">This may take a few seconds</span>
            )}
          </div>
        </button>

        {geoError && (
          <div className="flex items-start gap-2 bg-red-950/40 border border-red-500/20 rounded-xl px-3 py-2.5 mb-4">
            <span className="text-red-400 text-sm mt-0.5 shrink-0">⚠</span>
            <p className="text-xs text-red-300 leading-relaxed">{geoError}</p>
          </div>
        )}

        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 mb-3 px-1">
          Popular Cities
        </p>

        <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
          {CITIES.map((city) => {
            const isActive = current.name === city.name;
            return (
              <button
                key={city.name}
                onClick={() => { onSelect(city); onClose(); }}
                className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  isActive
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                    : "bg-white/[0.03] border-white/5 hover:bg-white/[0.07] hover:border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                {city.name}
                {isActive && <span className="ml-1.5 text-amber-400">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
