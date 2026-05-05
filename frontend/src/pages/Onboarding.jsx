import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { generateRoadmap } from "../api";

const ROLES = ["Software Engineer", "Data Scientist", "ML Engineer", "Backend Engineer", "Full Stack Engineer"];
const COMPANIES = ["Google", "Microsoft", "Amazon", "Flipkart", "Swiggy", "Zomato", "Razorpay", "CRED", "Atlassian", "Oracle", "Adobe", "Salesforce"];
const SKILLS = ["Python", "JavaScript", "Java", "C++", "SQL", "React", "Node.js", "Machine Learning", "System Design", "Data Structures"];
const WEAK = ["Dynamic Programming", "Graph Algorithms", "System Design", "OS Concepts", "Database Design", "Behavioral Questions", "Networking"];

const STEPS = ["Role & Companies", "Skills & Gaps", "Timeline"];

export default function Onboarding({onSuccess}) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    target_role: "",
    target_companies: [],
    current_skills: [],
    weak_areas: [],
    timeline_days: 30,
  });
  const navigate = useNavigate();

  const toggle = (field, val) => {
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(val) ? f[field].filter((x) => x !== val) : [...f[field], val],
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const profileId = uuidv4();
      await generateRoadmap({ ...form, profile_id: profileId });
      onSuccess(profileId);
      navigate("/dashboard");
    } catch (e) {
      alert("Error generating roadmap. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.name && form.target_role && form.target_companies.length > 0;
    if (step === 1) return form.current_skills.length > 0;
    return true;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "linear-gradient(135deg, #040d1e 0%, #0d1a38 50%, #040d1e 100%)" }}>
      {/* Ambient glow */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none" style={{ background: "#6366f1" }} />
      <div className="fixed bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-8 blur-3xl pointer-events-none" style={{ background: "#7c3aed" }} />

      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-xs font-mono" style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#818cf8" }}>
            PLACEMENT TRACKER
          </div>
          <h1 className="font-display text-4xl font-bold text-white mb-2">Build your roadmap.</h1>
          <p className="text-slate-400 text-sm">Personalized. AI-powered. Day by day.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${i <= step ? "text-white" : "text-slate-600"}`}
                  style={{ background: i < step ? "#6366f1" : i === step ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.05)", border: i === step ? "1px solid #6366f1" : "1px solid transparent" }}>
                  {i < step ? "✓" : i + 1}
                </div>
                <span className={`text-xs font-display ${i === step ? "text-indigo-400" : "text-slate-600"}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className="w-8 h-px" style={{ background: i < step ? "#6366f1" : "rgba(255,255,255,0.1)" }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8" style={{ background: "rgba(13,26,56,0.8)", border: "1px solid rgba(99,102,241,0.2)", backdropFilter: "blur(20px)" }}>

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">Your Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(99,102,241,0.2)" }}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(99,102,241,0.2)")}
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-widest">Target Role</label>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <button key={r} onClick={() => setForm({ ...form, target_role: r })}
                      className="px-3 py-1.5 rounded-lg text-sm transition-all font-display"
                      style={{
                        background: form.target_role === r ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.04)",
                        border: form.target_role === r ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
                        color: form.target_role === r ? "#818cf8" : "#94a3b8",
                      }}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-widest">Target Companies (pick 1–4)</label>
                <div className="flex flex-wrap gap-2">
                  {COMPANIES.map((c) => (
                    <button key={c} onClick={() => toggle("target_companies", c)}
                      className="px-3 py-1.5 rounded-lg text-sm transition-all font-display"
                      style={{
                        background: form.target_companies.includes(c) ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.04)",
                        border: form.target_companies.includes(c) ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
                        color: form.target_companies.includes(c) ? "#818cf8" : "#94a3b8",
                      }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-widest">Current Skills</label>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((s) => (
                    <button key={s} onClick={() => toggle("current_skills", s)}
                      className="px-3 py-1.5 rounded-lg text-sm transition-all font-display"
                      style={{
                        background: form.current_skills.includes(s) ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.04)",
                        border: form.current_skills.includes(s) ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
                        color: form.current_skills.includes(s) ? "#818cf8" : "#94a3b8",
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-widest">Weak Areas (be honest)</label>
                <div className="flex flex-wrap gap-2">
                  {WEAK.map((w) => (
                    <button key={w} onClick={() => toggle("weak_areas", w)}
                      className="px-3 py-1.5 rounded-lg text-sm transition-all font-display"
                      style={{
                        background: form.weak_areas.includes(w) ? "rgba(220,38,38,0.2)" : "rgba(255,255,255,0.04)",
                        border: form.weak_areas.includes(w) ? "1px solid rgba(220,38,38,0.6)" : "1px solid rgba(255,255,255,0.08)",
                        color: form.weak_areas.includes(w) ? "#fca5a5" : "#94a3b8",
                      }}>
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-widest">
                  Prep Timeline — <span style={{ color: "#818cf8" }}>{form.timeline_days} days</span>
                </label>
                <input type="range" min="14" max="90" step="7" value={form.timeline_days}
                  onChange={(e) => setForm({ ...form, timeline_days: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
                <div className="flex justify-between text-xs text-slate-600 mt-1 font-mono">
                  <span>2 weeks</span><span>1 month</span><span>2 months</span><span>3 months</span>
                </div>
              </div>

              <div className="rounded-xl p-4 space-y-2" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
                <p className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-3">Summary</p>
                <p className="text-sm text-white"><span className="text-slate-400">Name:</span> {form.name}</p>
                <p className="text-sm text-white"><span className="text-slate-400">Role:</span> {form.target_role}</p>
                <p className="text-sm text-white"><span className="text-slate-400">Companies:</span> {form.target_companies.join(", ")}</p>
                <p className="text-sm text-white"><span className="text-slate-400">Skills:</span> {form.current_skills.join(", ")}</p>
                <p className="text-sm text-white"><span className="text-slate-400">Weak areas:</span> {form.weak_areas.join(", ") || "none"}</p>
                <p className="text-sm text-white"><span className="text-slate-400">Timeline:</span> {form.timeline_days} days</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)}
                className="flex-1 py-3 rounded-xl text-sm font-display font-semibold transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8" }}>
                Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(step + 1)} disabled={!canNext()}
                className="flex-1 py-3 rounded-xl text-sm font-display font-bold transition-all disabled:opacity-40"
                style={{ background: canNext() ? "#6366f1" : "rgba(99,102,241,0.2)", color: "white" }}>
                Continue →
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading || !canNext()}
                className="flex-1 py-3 rounded-xl text-sm font-display font-bold transition-all disabled:opacity-40"
                style={{ background: loading ? "rgba(99,102,241,0.3)" : "#6366f1", color: "white" }}>
                {loading ? "Generating roadmap…" : "Generate My Roadmap →"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
