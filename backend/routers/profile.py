from fastapi import APIRouter, HTTPException
from services.db import supabase

router = APIRouter()

@router.get("/{profile_id}")
def get_profile(profile_id: str):
    result = supabase.table("profiles").select("*").eq("id", profile_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result.data
