import React, { useState } from "react";

const CATEGORIES = ["DSA", "System Design", "Behavioral", "Domain Knowledge", "Projects"];

export default function SessionLogger({ roadmap, onLog, sessions }) {
  const [form, setForm] = useState({ topic: "", category: "DSA", duration_minutes: 60, notes: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const topics = [...new Set(roadmap.map(i => i.topic))].sort();

  const handleLog = async () => {
    if (!form.topic) return;
    setLoading(true);
    await onLog(form);
    setDone(true);
    setLoading(false);
    setTimeout(() => setDone(false), 2000);
    setForm({ topic: "", category: "DSA", duration_minutes: 60, notes: "" });
  };

  const totalMinutes = sessions.reduce((acc, s) => acc + (s.duration_minutes || 0), 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Logger form */}
      <div>
        <h2 className="font-display font-bold text-white text-lg mb-6">Log a Session</h2>
        <div className="rounded-2xl p-6 space-y-4" style={{ background: "rgba(13,26,56,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">Topic</label>
            <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className="w-full rounded-lg px-4 py-3 text-sm text-white outline-none"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(99,102,241,0.2)", color: form.topic ? "white" : "#475569" }}>
              <option value="">Select a topic</option>
              {topics.map(t => <option key={t} value={t} style={{ background: "#0d1a38" }}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, category: c })}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono transition-all"
                  style={{
                    background: form.category === c ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.04)",
                    border: form.category === c ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
                    color: form.category === c ? "#818cf8" : "#475569",
                  }}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">
              Duration — <span style={{ color: "#818cf8" }}>{form.duration_minutes} min</span>
            </label>
            <input type="range" min="15" max="240" step="15" value={form.duration_minutes}
              onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
              className="w-full accent-indigo-500" />
            <div className="flex justify-between text-xs font-mono text-slate-600 mt-1">
              <span>15m</span><span>1h</span><span>2h</span><span>4h</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">Notes (optional)</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2} placeholder="What did you cover? Any blockers?"
              className="w-full rounded-lg px-4 py-3 text-sm text-white outline-none resize-none"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(99,102,241,0.15)" }} />
          </div>

          <button onClick={handleLog} disabled={!form.topic || loading}
            className="w-full py-3 rounded-xl text-sm font-display font-bold transition-all disabled:opacity-40"
            style={{ background: done ? "rgba(34,197,94,0.3)" : "#6366f1", color: done ? "#22c55e" : "white", border: done ? "1px solid rgba(34,197,94,0.4)" : "none" }}>
            {loading ? "Saving…" : done ? "✓ Logged!" : "Log Session"}
          </button>
        </div>
      </div>

      {/* Session history */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-white text-lg">Session History</h2>
          <span className="font-mono text-xs" style={{ color: "#818cf8" }}>{totalHours}h total</span>
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-xl p-8 text-center" style={{ background: "rgba(13,26,56,0.5)", border: "1px solid rgba(99,102,241,0.1)" }}>
            <p className="text-slate-500 text-sm">No sessions logged yet.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {sessions.map((s) => (
              <div key={s.id} className="rounded-xl p-4 flex items-center justify-between"
                style={{ background: "rgba(13,26,56,0.6)", border: "1px solid rgba(99,102,241,0.1)" }}>
                <div>
                  <p className="text-sm font-display font-medium text-white">{s.topic}</p>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {s.category} · {new Date(s.logged_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <span className="font-mono text-sm font-bold" style={{ color: "#6366f1" }}>{s.duration_minutes}m</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
