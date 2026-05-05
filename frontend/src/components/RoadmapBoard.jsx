import React, { useState } from "react";

const CATEGORIES = ["DSA", "System Design", "Behavioral", "Domain Knowledge", "Projects"];
const PRIORITY_COLOR = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
const PRIORITY_BG = { high: "rgba(239,68,68,0.12)", medium: "rgba(245,158,11,0.12)", low: "rgba(34,197,94,0.12)" };

export default function RoadmapBoard({ roadmap, onComplete }) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? roadmap : filter === "pending" ? roadmap.filter(i => !i.is_completed) : roadmap.filter(i => i.is_completed);

  return (
    <div>
      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {["all", "pending", "completed"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all"
            style={{
              background: filter === f ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.03)",
              border: filter === f ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.06)",
              color: filter === f ? "#818cf8" : "#475569",
            }}>
            {f}
          </button>
        ))}
        <span className="ml-auto text-xs font-mono text-slate-500 self-center">
          {roadmap.filter(i => i.is_completed).length}/{roadmap.length} done
        </span>
      </div>

      {/* Category columns */}
      <div className="space-y-8">
        {CATEGORIES.map((cat) => {
          const items = filtered.filter(i => i.category === cat);
          if (!items.length) return null;
          const all = roadmap.filter(i => i.category === cat);
          const done = all.filter(i => i.is_completed).length;
          const pct = all.length ? Math.round((done / all.length) * 100) : 0;

          return (
            <div key={cat}>
              <div className="flex items-center gap-4 mb-3">
                <h3 className="font-display font-bold text-white text-sm uppercase tracking-widest">{cat}</h3>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
                <div className="font-mono text-xs" style={{ color: pct === 100 ? "#22c55e" : "#6366f1" }}>{pct}%</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((item) => (
                  <div key={item.id}
                    className="rounded-xl p-4 transition-all group relative overflow-hidden"
                    style={{
                      background: item.is_completed ? "rgba(34,197,94,0.06)" : "rgba(13,26,56,0.7)",
                      border: item.is_completed ? "1px solid rgba(34,197,94,0.2)" : "1px solid rgba(99,102,241,0.12)",
                      opacity: item.is_completed ? 0.7 : 1,
                    }}>
                    {/* Priority bar */}
                    <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t" style={{ background: PRIORITY_COLOR[item.priority] }} />

                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-display font-semibold text-white leading-tight">{item.topic}</p>
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded shrink-0"
                        style={{ background: PRIORITY_BG[item.priority], color: PRIORITY_COLOR[item.priority] }}>
                        {item.priority}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-3 leading-relaxed">{item.task}</p>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-600">{item.estimated_hours}h est.</span>
                      {!item.is_completed ? (
                        <button onClick={() => onComplete(item.id)}
                          className="text-xs font-mono px-2 py-1 rounded transition-all opacity-0 group-hover:opacity-100"
                          style={{ background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)", color: "#818cf8" }}>
                          Mark done ✓
                        </button>
                      ) : (
                        <span className="text-xs font-mono" style={{ color: "#22c55e" }}>✓ Done</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
