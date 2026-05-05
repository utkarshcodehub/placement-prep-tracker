import os
import json
import re
import uuid
from groq import Groq
from dotenv import load_dotenv
load_dotenv()

client = Groq(api_key=os.environ["GROQ_API_KEY"])

async def generate_roadmap_ai(target_role, target_companies, current_skills, weak_areas, timeline_days):
    companies_str = ", ".join(target_companies)
    skills_str = ", ".join(current_skills)
    weak_str = ", ".join(weak_areas) if weak_areas else "none specified"

    prompt = f"""You are a placement preparation expert. Generate a structured roadmap for a student targeting {target_role} roles at {companies_str}.

Student profile:
- Current skills: {skills_str}
- Weak areas: {weak_str}
- Timeline: {timeline_days} days

Return ONLY a JSON array of roadmap items. Each item must have exactly these fields:
- id: unique string (use short ids like "item_001")
- category: one of "DSA", "System Design", "Behavioral", "Domain Knowledge", "Projects"
- topic: specific topic name (e.g., "Binary Search", "Load Balancing")
- task: one-line action item
- priority: "high", "medium", or "low"
- estimated_hours: integer 1-4

Generate 20-25 items spread across categories, weighted by what matters most for {target_role} at {companies_str}.
Return ONLY the JSON array, no markdown, no explanation."""
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=3000,
        )

        raw = response.choices[0].message.content.strip()
        print("RAW AI RESPONSE:", raw[:500])
        raw = re.sub(r"```json|```", "", raw).strip()
        items = json.loads(raw)

        # Ensure UUIDs
        for item in items:
            item["id"] = str(uuid.uuid4())

        return items
    except Exception as e:
        print("AI ERROR:", str(e))
        raise

async def generate_daily_focus_ai(profile, roadmap, recent_sessions):
    completed = [i for i in roadmap if i.get("is_completed")]
    pending = [i for i in roadmap if not i.get("is_completed")]

    high_priority_pending = [i for i in pending if i.get("priority") == "high"]

    recent_topics = [s.get("topic") for s in recent_sessions[:5]]

    prompt = f"""You are a placement prep coach. Give a sharp daily focus brief for today.

Student: {profile.get("name")}, targeting {profile.get("target_role")} at {", ".join(profile.get("target_companies", []))}
Days remaining: {profile.get("timeline_days")} days from start (check progress)
Progress: {len(completed)}/{len(roadmap)} tasks completed
High-priority pending: {[i.get("topic") for i in high_priority_pending[:5]]}
Recent sessions (last 5): {recent_topics}

Return ONLY a JSON object with:
- greeting: one punchy motivational line (15 words max, specific to their situation)
- focus_areas: array of 3 objects, each with:
  - category: category name
  - topic: specific topic to focus on today
  - reason: one sentence why this matters NOW
  - suggested_duration_minutes: integer
- avoid_today: array of 1-2 topics they've over-studied recently
- daily_tip: one tactical tip for today (20 words max)

Return ONLY JSON, no markdown."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5,
        max_tokens=800,
    )

    raw = response.choices[0].message.content.strip()
    raw = re.sub(r"```json|```", "", raw).strip()
    return json.loads(raw)

async def analyze_gaps_ai(roadmap, sessions):
    completed_topics = [i.get("topic") for i in roadmap if i.get("is_completed")]
    pending_by_category = {}
    for item in roadmap:
        if not item.get("is_completed"):
            cat = item.get("category", "Other")
            pending_by_category.setdefault(cat, []).append(item.get("topic"))

    session_categories = {}
    for s in sessions:
        cat = s.get("category", "Other")
        session_categories[cat] = session_categories.get(cat, 0) + s.get("duration_minutes", 0)

    prompt = f"""Analyze placement prep gaps.

Completed topics: {completed_topics}
Pending by category: {json.dumps(pending_by_category)}
Time spent by category (minutes): {json.dumps(session_categories)}

Return ONLY a JSON object with:
- critical_gaps: array of up to 3 objects with:
  - category: string
  - topics: array of topic strings
  - urgency: "critical" | "moderate"
  - action: one concrete action sentence
- neglected_categories: array of category names getting less attention
- strongest_area: string (category they're doing best in)
- overall_health: "on track" | "needs attention" | "at risk"
- summary: 2 sentences max

Return ONLY JSON, no markdown."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=800,
    )

    raw = response.choices[0].message.content.strip()
    raw = re.sub(r"```json|```", "", raw).strip()
    return json.loads(raw)
