from fastapi import APIRouter
from pydantic import BaseModel
from services.db import supabase
import uuid
from datetime import datetime

router = APIRouter()

class SessionInput(BaseModel):
    profile_id: str
    topic: str
    category: str
    duration_minutes: int
    notes: str = ""

@router.post("/log")
def log_session(data: SessionInput):
    session = {
        "id": str(uuid.uuid4()),
        "profile_id": data.profile_id,
        "topic": data.topic,
        "category": data.category,
        "duration_minutes": data.duration_minutes,
        "notes": data.notes,
        "logged_at": datetime.utcnow().isoformat(),
    }
    supabase.table("sessions").insert(session).execute()
    return {"status": "logged", "session": session}

@router.get("/{profile_id}")
def get_sessions(profile_id: str):
    sessions = supabase.table("sessions").select("*").eq("profile_id", profile_id).order("logged_at", desc=True).execute()
    return {"sessions": sessions.data}
