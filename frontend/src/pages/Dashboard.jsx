import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getRoadmap, getDailyFocus, analyzeGaps, completeItem, logSession, getSessions, getProfile } from "../api";
import RoadmapBoard from "../components/RoadmapBoard";
import DailyFocus from "../components/DailyFocus";
import SessionLogger from "../components/SessionLogger";
import GapAnalysis from "../components/GapAnalysis";

const TABS = ["Roadmap", "Today's Focus", "Log Session", "Gap Analysis"];

export default function Dashboard({profileId, onClear}) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [profile, setProfile] = useState(null);
  const [roadmap, setRoadmap] = useState([]);
  const [focus, setFocus] = useState(null);
  const [gaps, setGaps] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profileId) return;
    loadData();
  }, [profileId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileRes, roadmapRes, sessionsRes] = await Promise.all([
        getProfile(profileId),
        getRoadmap(profileId),
        getSessions(profileId),
      ]);
      console.log("PROFILE:", profileRes.data);
      console.log("ROADMAP:", roadmapRes.data.roadmap);
      setProfile(profileRes.data);
      setRoadmap(roadmapRes.data.roadmap || []);
      setSessions(sessionsRes.data.sessions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (itemId) => {
    await completeItem(itemId);
    setRoadmap((r) => r.map((i) => (i.id === itemId ? { ...i, is_completed: true } : i)));
  };

  const handleLogSession = async (sessionData) => {
    await logSession({ ...sessionData, profile_id: profileId });
    await loadData();
  };

  const handleFocus = async () => {
    const res = await getDailyFocus(profileId);
    setFocus(res.data.focus);
  };

  const handleGaps = async () => {
    const res = await analyzeGaps(profileId);
    setGaps(res.data.gaps);
  };

  const completed = roadmap.filter((i) => i.is_completed).length;
  const pct = roadmap.length ? Math.round((completed / roadmap.length) * 100) : 0;

  const CATEGORIES = ["DSA", "System Design", "Behavioral", "Domain Knowledge", "Projects"];
  const categoryStats = CATEGORIES.map((cat) => {
    const items = roadmap.filter((i) => i.category === cat);
    const done = items.filter((i) => i.is_completed).length;
    return { cat, total: items.length, done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }).filter((c) => c.total > 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#040d1e" }}>
        <div className="text-center">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-sm font-mono">Loading your roadmap…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#040d1e" }}>
      {/* Top nav */}
      <header style={{ background: "rgba(7,15,36,0.9)", borderBottom: "1px solid rgba(99,102,241,0.15)", backdropFilter: "blur(20px)" }} className="sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <span className="font-display font-bold text-white text-lg">{profile?.name || "Dashboard"}</span>
            <span className="ml-3 text-xs font-mono px-2 py-0.5 rounded" style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}>
              {profile?.target_role}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-xs font-mono text-slate-400">OVERALL</div>
              <div className="text-sm font-display font-bold" style={{ color: "#818cf8" }}>{pct}% complete</div>
            </div>
            <div className="w-24 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "linear-gradient(90deg, #6366f1, #818cf8)" }} />
            </div>
            <button onClick={() => { onClear(); navigate("/onboarding"); }}
              className="text-xs font-mono text-slate-500 hover:text-red-400 transition-colors">
              Reset
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-6 flex gap-1 pb-0">
          {TABS.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className="px-4 py-2.5 text-sm font-display font-medium transition-all relative"
              style={{ color: tab === i ? "#818cf8" : "#475569" }}>
              {t}
              {tab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t" style={{ background: "#6366f1" }} />}
            </button>
          ))}
        </div>
      </header>

      {/* Category progress strip */}
      <div style={{ background: "rgba(13,26,56,0.5)", borderBottom: "1px solid rgba(99,102,241,0.1)" }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex gap-6 overflow-x-auto">
          {categoryStats.map(({ cat, done, total, pct }) => (
            <div key={cat} className="flex items-center gap-3 shrink-0">
              <div className="text-xs font-mono text-slate-400 w-28">{cat}</div>
              <div className="w-24 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct === 100 ? "#22c55e" : "#6366f1" }} />
              </div>
              <div className="text-xs font-mono" style={{ color: "#475569" }}>{done}/{total}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {tab === 0 && <RoadmapBoard roadmap={roadmap} onComplete={handleComplete} />}
        {tab === 1 && <DailyFocus focus={focus} onFetch={handleFocus} />}
        {tab === 2 && <SessionLogger roadmap={roadmap} onLog={handleLogSession} sessions={sessions} />}
        {tab === 3 && <GapAnalysis gaps={gaps} onFetch={handleGaps} />}
      </main>
    </div>
  );
}
