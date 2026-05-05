from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from services.ai import generate_roadmap_ai, generate_daily_focus_ai, analyze_gaps_ai
from services.db import supabase

router = APIRouter()

class ProfileInput(BaseModel):
    profile_id: str
    name: str
    target_role: str
    target_companies: List[str]
    current_skills: List[str]
    weak_areas: List[str]
    timeline_days: int

class DailyFocusInput(BaseModel):
    profile_id: str

class GapInput(BaseModel):
    profile_id: str

# ⚠️ Static POST routes MUST come before /{profile_id}
@router.post("/generate")
async def generate_roadmap(data: ProfileInput):
    supabase.table("profiles").insert({
    "id": data.profile_id,
    "name": data.name,
    "target_role": data.target_role,
    "target_companies": data.target_companies,
    "current_skills": data.current_skills,
    "weak_areas": data.weak_areas,
    "timeline_days": data.timeline_days,
}).execute()

    roadmap_items = await generate_roadmap_ai(
        target_role=data.target_role,
        target_companies=data.target_companies,
        current_skills=data.current_skills,
        weak_areas=data.weak_areas,
        timeline_days=data.timeline_days,
    )

    items_to_insert = [
    {
        "profile_id": data.profile_id,
        "category": item["category"],
        "topic": item["topic"],
        "task": item["task"],
        "priority": item["priority"],
        "estimated_hours": item["estimated_hours"],
        "is_completed": False,
    }
    for item in roadmap_items
]
    print("INSERTING", len(items_to_insert), "items, first:", items_to_insert[0])
    supabase.table("roadmap_items").delete().eq("profile_id", data.profile_id).execute()
    supabase.table("roadmap_items").insert(items_to_insert).execute()

    return {"roadmap": roadmap_items}

@router.post("/daily-focus")
async def daily_focus(data: DailyFocusInput):
    profile = supabase.table("profiles").select("*").eq("id", data.profile_id).single().execute()
    roadmap = supabase.table("roadmap_items").select("*").eq("profile_id", data.profile_id).execute()
    sessions = supabase.table("sessions").select("*").eq("profile_id", data.profile_id).order("logged_at", desc=True).limit(10).execute()

    focus = await generate_daily_focus_ai(
        profile=profile.data,
        roadmap=roadmap.data,
        recent_sessions=sessions.data,
    )
    return {"focus": focus}

@router.post("/analyze-gaps")
async def analyze_gaps(data: GapInput):
    roadmap = supabase.table("roadmap_items").select("*").eq("profile_id", data.profile_id).execute()
    sessions = supabase.table("sessions").select("*").eq("profile_id", data.profile_id).execute()

    gaps = await analyze_gaps_ai(roadmap=roadmap.data, sessions=sessions.data)
    return {"gaps": gaps}

# ⚠️ Dynamic route LAST
@router.get("/{profile_id}")
def get_roadmap(profile_id: str):
    items = supabase.table("roadmap_items").select("*").eq("profile_id", profile_id).execute()
    return {"roadmap": items.data}

@router.patch("/{item_id}/complete")
def complete_item(item_id: str):
    supabase.table("roadmap_items").update({"is_completed": True}).eq("id", item_id).execute()
    return {"status": "updated"}