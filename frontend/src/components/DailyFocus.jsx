import React, { useState } from "react";

export default function DailyFocus({ focus, onFetch }) {
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    setLoading(true);
    await onFetch();
    setLoading(false);
  };

  const DURATION_COLOR = (mins) => {
    if (mins <= 30) return "#22c55e";
    if (mins <= 60) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="max-w-2xl">
      {!focus ? (
        <div className="rounded-2xl p-10 text-center" style={{ background: "rgba(13,26,56,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>
          <div className="text-4xl mb-4">🎯</div>
          <h2 className="font-display font-bold text-white text-xl mb-2">Get today's focus brief</h2>
          <p className="text-slate-400 text-sm mb-6">AI analyzes your progress and tells you exactly what to work on today.</p>
          <button onClick={handleFetch} disabled={loading}
            className="px-6 py-3 rounded-xl font-display font-bold text-sm transition-all"
            style={{ background: loading ? "rgba(99,102,241,0.3)" : "#6366f1", color: "white" }}>
            {loading ? "Analyzing…" : "Generate Focus Brief"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Greeting */}
          <div className="rounded-2xl p-6" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(124,58,237,0.1))", border: "1px solid rgba(99,102,241,0.3)" }}>
            <p className="text-xs font-mono text-indigo-400 uppercase tracking-widest mb-2">TODAY'S MISSION</p>
            <p className="font-display font-bold text-white text-xl leading-snug">{focus.greeting}</p>
          </div>

          {/* Focus areas */}
          <div className="space-y-3">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Focus Areas</p>
            {focus.focus_areas?.map((area, i) => (
              <div key={i} className="rounded-xl p-5" style={{ background: "rgba(13,26,56,0.7)", border: "1px solid rgba(99,102,241,0.12)" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}>{area.category}</span>
                    <span className="font-display font-semibold text-white text-sm">{area.topic}</span>
                  </div>
                  <span className="font-mono text-xs font-bold" style={{ color: DURATION_COLOR(area.suggested_duration_minutes) }}>
                    {area.suggested_duration_minutes}min
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{area.reason}</p>
              </div>
            ))}
          </div>

          {/* Avoid & tip */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-4" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
              <p className="text-xs font-mono text-red-400 uppercase tracking-widest mb-2">Avoid Today</p>
              <div className="flex flex-wrap gap-1">
                {focus.avoid_today?.map((t, i) => (
                  <span key={i} className="text-xs text-red-300 font-mono">{t}</span>
                ))}
              </div>
            </div>
            <div className="rounded-xl p-4" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
              <p className="text-xs font-mono text-amber-400 uppercase tracking-widest mb-2">Daily Tip</p>
              <p className="text-xs text-amber-200 leading-relaxed">{focus.daily_tip}</p>
            </div>
          </div>

          <button onClick={handleFetch} disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-mono text-slate-500 hover:text-slate-400 transition-colors"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            {loading ? "Refreshing…" : "↻ Refresh brief"}
          </button>
        </div>
      )}
    </div>
  );
}
