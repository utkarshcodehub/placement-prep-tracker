import React, { useState } from "react";

const URGENCY_COLOR = { critical: "#ef4444", moderate: "#f59e0b" };
const URGENCY_BG = { critical: "rgba(239,68,68,0.08)", moderate: "rgba(245,158,11,0.08)" };
const HEALTH_CONFIG = {
  "on track": { color: "#22c55e", label: "On Track", icon: "✓" },
  "needs attention": { color: "#f59e0b", label: "Needs Attention", icon: "⚠" },
  "at risk": { color: "#ef4444", label: "At Risk", icon: "✗" },
};

export default function GapAnalysis({ gaps, onFetch }) {
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    setLoading(true);
    await onFetch();
    setLoading(false);
  };

  return (
    <div className="max-w-2xl">
      {!gaps ? (
        <div className="rounded-2xl p-10 text-center" style={{ background: "rgba(13,26,56,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="font-display font-bold text-white text-xl mb-2">Analyze your gaps</h2>
          <p className="text-slate-400 text-sm mb-6">AI scans your progress and surfaces what needs the most attention.</p>
          <button onClick={handleFetch} disabled={loading}
            className="px-6 py-3 rounded-xl font-display font-bold text-sm transition-all"
            style={{ background: loading ? "rgba(99,102,241,0.3)" : "#6366f1", color: "white" }}>
            {loading ? "Analyzing…" : "Run Gap Analysis"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Health banner */}
          {gaps.overall_health && (() => {
            const h = HEALTH_CONFIG[gaps.overall_health] || HEALTH_CONFIG["on track"];
            return (
              <div className="rounded-2xl p-5 flex items-center justify-between"
                style={{ background: `${h.color}14`, border: `1px solid ${h.color}40` }}>
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: h.color }}>Overall Health</p>
                  <p className="font-display font-bold text-white text-lg">{h.icon} {h.label}</p>
                  <p className="text-xs text-slate-400 mt-1">{gaps.summary}</p>
                </div>
                <span className="font-display font-bold text-5xl opacity-20" style={{ color: h.color }}>{h.icon}</span>
              </div>
            );
          })()}

          {/* Critical gaps */}
          {gaps.critical_gaps?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Critical Gaps</p>
              {gaps.critical_gaps.map((g, i) => (
                <div key={i} className="rounded-xl p-5"
                  style={{ background: URGENCY_BG[g.urgency], border: `1px solid ${URGENCY_COLOR[g.urgency]}30` }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-semibold text-white text-sm">{g.category}</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded"
                      style={{ background: `${URGENCY_COLOR[g.urgency]}20`, color: URGENCY_COLOR[g.urgency] }}>
                      {g.urgency}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {g.topics?.map((t, j) => (
                      <span key={j} className="text-xs font-mono px-2 py-0.5 rounded text-slate-300"
                        style={{ background: "rgba(255,255,255,0.06)" }}>{t}</span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{g.action}</p>
                </div>
              ))}
            </div>
          )}

          {/* Neglected + Strongest */}
          <div className="grid grid-cols-2 gap-3">
            {gaps.neglected_categories?.length > 0 && (
              <div className="rounded-xl p-4" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                <p className="text-xs font-mono text-red-400 uppercase tracking-widest mb-2">Neglected</p>
                <div className="space-y-1">
                  {gaps.neglected_categories.map((c, i) => (
                    <p key={i} className="text-xs text-red-200 font-mono">{c}</p>
                  ))}
                </div>
              </div>
            )}
            {gaps.strongest_area && (
              <div className="rounded-xl p-4" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
                <p className="text-xs font-mono text-green-400 uppercase tracking-widest mb-2">Strongest</p>
                <p className="text-sm font-display font-semibold text-green-200">{gaps.strongest_area}</p>
              </div>
            )}
          </div>

          <button onClick={handleFetch} disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-mono text-slate-500 hover:text-slate-400 transition-colors"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            {loading ? "Re-analyzing…" : "↻ Re-analyze"}
          </button>
        </div>
      )}
    </div>
  );
}
