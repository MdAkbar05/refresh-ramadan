"use client";

const PRAYERS = [
  { key: "fajr", label: "Fajr", sub: "Sehri", icon: "🌙" },
  { key: "dhuhr", label: "Dhuhr", sub: "Noon", icon: "☀️" },
  { key: "asr", label: "Asr", sub: "Afternoon", icon: "🌤️" },
  { key: "maghrib", label: "Maghrib", sub: "Iftar", icon: "🌇" },
  { key: "isha", label: "Isha", sub: "Night", icon: "🌃" },
];

export default function PrayerTable({ times, fmt12, nextKey, currentMinutes }) {
  return (
    <div className="glass overflow-hidden fade-up fade-up-5">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-white/5 flex items-center gap-2.5">
        <span className="text-base">🕌</span>
        <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-slate-300">
          5 Daily Prayers Start from
        </span>
      </div>

      {PRAYERS.map((p, i) => {
        const t = times?.[p.key];
        const isNext = nextKey === p.key;
        const tMin = t?.totalMinutes ?? 0;
        const elapsed = (currentMinutes - tMin + 1440) % 1440;
        const isPast = t && elapsed > 0 && elapsed < 720 && !isNext;

        return (
          <div
            key={p.key}
            className={`flex items-center justify-between px-5 py-3.5 border-b border-white/5 last:border-0 transition-colors ${
              isNext
                ? "bg-emerald-900/20"
                : isPast
                  ? "opacity-40"
                  : "hover:bg-white/2"
            }`}
            style={{ animationDelay: `${0.36 + i * 0.06}s` }}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  isNext
                    ? "bg-emerald-900/50 border border-emerald-500/30"
                    : "bg-white/4 border border-white/5"
                }`}
              >
                {p.icon}
              </div>
              <div>
                <p
                  className={`text-sm font-semibold ${
                    isNext ? "text-emerald-300" : "text-slate-200"
                  }`}
                >
                  {p.label}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {isNext ? "Next prayer" : p.sub}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p
                className={`font-cinzel font-semibold text-base ${
                  isNext ? "text-emerald-300" : "text-slate-300"
                }`}
              >
                {fmt12(t)}
              </p>
              {isNext && t && (
                <p className="text-[10px] text-emerald-600 mt-0.5">
                  ▶ coming up
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
