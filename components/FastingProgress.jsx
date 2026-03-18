"use client";

export default function FastingProgress({
  sehriMinutes,
  iftarMinutes,
  currentMinutes,
  fmt12Sehri,
  fmt12Iftar,
}) {
  // Calculate progress 0→1 from sehri to iftar
  const duration = (iftarMinutes - sehriMinutes + 1440) % 1440;
  const elapsed = (currentMinutes - sehriMinutes + 1440) % 1440;
  const progress =
    duration > 0 ? Math.min(Math.max(elapsed / duration, 0), 1) : 0;
  const isFasting = elapsed < duration;

  return (
    <div className="glass p-4 fade-up fade-up-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-[0.25em] text-slate-400">
          Fasting Progress
        </span>
        <span
          className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
            isFasting
              ? "bg-emerald-900/50 text-emerald-300 border border-emerald-500/20"
              : "bg-slate-800/80 text-slate-400 border border-white/5"
          }`}
        >
          {isFasting ? "Fasting 🤲" : "Outside Fast"}
        </span>
      </div>

      {/* Bar track */}
      <div className="relative h-2.5 bg-white/8 rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-1200 ease-out"
          style={{
            width: `${progress * 100}%`,
            background: "linear-gradient(to right, #6366f1, #a855f7, #f59e0b)",
          }}
        />
        {/* Sun marker */}
        {progress > 0.02 && progress < 0.99 && (
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 -translate-x-1/2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] transition-all duration-1200"
            style={{ left: `${progress * 100}%` }}
          />
        )}
      </div>

      <div className="flex justify-between mt-2">
        <span className="text-[10px] text-slate-500">{fmt12Sehri}</span>
        <span className="text-[10px] text-slate-500 tabular-nums">
          {Math.round(progress * 100)}%
        </span>
        <span className="text-[10px] text-slate-500">{fmt12Iftar}</span>
      </div>
    </div>
  );
}
