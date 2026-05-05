from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import roadmap, sessions, profile

app = FastAPI(title="Placement Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(roadmap.router, prefix="/roadmap", tags=["roadmap"])
app.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
app.include_router(profile.router, prefix="/profile", tags=["profile"])

@app.get("/health")
def health():
    return {"status": "ok"}

