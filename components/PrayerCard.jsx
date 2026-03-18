"use client";

export default function PrayerCard({ type, time, countdown }) {
  const isSehri = type === "sehri";

  return (
    <div
      className={`relative rounded-[var(--radius-card)] p-5 overflow-hidden border fade-up ${
        isSehri
          ? "border-indigo-500/20 bg-gradient-to-br from-indigo-950/70 to-slate-900/50"
          : "border-amber-500/20 bg-gradient-to-br from-amber-950/70 to-slate-900/50"
      }`}
    >
      {/* Glow blob */}
      <div
        className={`absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-30 ${
          isSehri ? "bg-indigo-600" : "bg-amber-500"
        }`}
      />

      <div className="relative z-10">
        {/* Label */}
        <div className="flex items-center gap-1.5 mb-3">
          <span className="text-lg">{isSehri ? "🌙" : "🌇"}</span>
          <span
            className={`text-[10px] font-semibold tracking-[0.25em] uppercase ${
              isSehri ? "text-indigo-300" : "text-amber-300"
            }`}
          >
            {isSehri ? "Sehri" : "Iftar"}
          </span>
        </div>

        {/* Time */}
        <p className="font-cinzel text-3xl font-bold text-white leading-none mb-1">
          {time}
        </p>

        {/* Divider */}
        <div
          className={`h-px w-full my-3 ${
            isSehri ? "bg-indigo-500/20" : "bg-amber-500/20"
          }`}
        />

        {/* Countdown */}
        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-1.5">
          Remaining
        </p>
        <p
          className={`font-cinzel text-xl font-semibold ${
            isSehri ? "text-indigo-200" : "text-amber-200"
          }`}
        >
          {countdown.h}h {String(countdown.m).padStart(2, "0")}m
        </p>
      </div>
    </div>
  );
}
