from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import random


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
mongo_client = AsyncIOMotorClient(mongo_url)
db = mongo_client[os.environ['DB_NAME']]

app = FastAPI(title="Creator Studio API")
api_router = APIRouter(prefix="/api")


# ============ Models ============
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Client(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    company: Optional[str] = ""
    project: str
    status: str = "in_progress"  # in_progress | review | completed | on_hold
    priority: str = "medium"  # low | medium | high | urgent
    deadline: Optional[str] = None  # ISO date
    payment_status: str = "unpaid"  # unpaid | partial | paid
    amount: float = 0.0
    avatar_color: Optional[str] = None
    notes: Optional[str] = ""
    created_at: str = Field(default_factory=now_iso)


class ClientCreate(BaseModel):
    name: str
    company: Optional[str] = ""
    project: str
    status: Optional[str] = "in_progress"
    priority: Optional[str] = "medium"
    deadline: Optional[str] = None
    payment_status: Optional[str] = "unpaid"
    amount: Optional[float] = 0.0
    avatar_color: Optional[str] = None
    notes: Optional[str] = ""


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    company: Optional[str] = None
    project: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[str] = None
    payment_status: Optional[str] = None
    amount: Optional[float] = None
    avatar_color: Optional[str] = None
    notes: Optional[str] = None


class ContentItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    type: str = "reel"  # reel | short | longform | post
    platform: str = "instagram"  # instagram | youtube | tiktok | twitter
    scheduled_date: Optional[str] = None  # YYYY-MM-DD
    status: str = "idea"  # idea | scripting | filming | editing | scheduled | published
    script: Optional[str] = ""
    hook: Optional[str] = ""
    notes: Optional[str] = ""
    uploaded: bool = False
    created_at: str = Field(default_factory=now_iso)


class ContentItemCreate(BaseModel):
    title: str
    type: Optional[str] = "reel"
    platform: Optional[str] = "instagram"
    scheduled_date: Optional[str] = None
    status: Optional[str] = "idea"
    script: Optional[str] = ""
    hook: Optional[str] = ""
    notes: Optional[str] = ""
    uploaded: Optional[bool] = False


class ContentItemUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    platform: Optional[str] = None
    scheduled_date: Optional[str] = None
    status: Optional[str] = None
    script: Optional[str] = None
    hook: Optional[str] = None
    notes: Optional[str] = None
    uploaded: Optional[bool] = None


class RevisionVersion(BaseModel):
    version: int
    file_url: Optional[str] = ""
    note: Optional[str] = ""
    created_at: str = Field(default_factory=now_iso)


class Revision(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    client_name: Optional[str] = ""
    project: Optional[str] = ""
    request: str
    status: str = "pending"  # pending | in_review | approved
    priority: str = "medium"
    file_url: Optional[str] = ""
    versions: List[RevisionVersion] = []
    created_at: str = Field(default_factory=now_iso)


class RevisionCreate(BaseModel):
    title: str
    client_name: Optional[str] = ""
    project: Optional[str] = ""
    request: str
    status: Optional[str] = "pending"
    priority: Optional[str] = "medium"
    file_url: Optional[str] = ""


class RevisionUpdate(BaseModel):
    title: Optional[str] = None
    client_name: Optional[str] = None
    project: Optional[str] = None
    request: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    file_url: Optional[str] = None
    add_version_note: Optional[str] = None
    add_version_url: Optional[str] = None


# ============ Helpers ============
def clean_doc(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    return doc


# ============ Routes: Clients ============
@api_router.get("/clients", response_model=List[Client])
async def list_clients():
    docs = await db.clients.find({}, {"_id": 0}).to_list(1000)
    return docs


@api_router.post("/clients", response_model=Client)
async def create_client(payload: ClientCreate):
    obj = Client(**payload.model_dump())
    await db.clients.insert_one(obj.model_dump())
    return obj


@api_router.put("/clients/{client_id}", response_model=Client)
async def update_client(client_id: str, payload: ClientUpdate):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        existing = await db.clients.find_one({"id": client_id}, {"_id": 0})
        if not existing:
            raise HTTPException(status_code=404, detail="Client not found")
        return existing
    res = await db.clients.find_one_and_update(
        {"id": client_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    if not res:
        raise HTTPException(status_code=404, detail="Client not found")
    return res


@api_router.delete("/clients/{client_id}")
async def delete_client(client_id: str):
    res = await db.clients.delete_one({"id": client_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Client not found")
    return {"ok": True}


# ============ Routes: Content ============
@api_router.get("/content", response_model=List[ContentItem])
async def list_content():
    docs = await db.content.find({}, {"_id": 0}).to_list(2000)
    return docs


@api_router.post("/content", response_model=ContentItem)
async def create_content(payload: ContentItemCreate):
    obj = ContentItem(**payload.model_dump())
    await db.content.insert_one(obj.model_dump())
    return obj


@api_router.put("/content/{content_id}", response_model=ContentItem)
async def update_content(content_id: str, payload: ContentItemUpdate):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        existing = await db.content.find_one({"id": content_id}, {"_id": 0})
        if not existing:
            raise HTTPException(status_code=404, detail="Content not found")
        return existing
    res = await db.content.find_one_and_update(
        {"id": content_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    if not res:
        raise HTTPException(status_code=404, detail="Content not found")
    return res


@api_router.delete("/content/{content_id}")
async def delete_content(content_id: str):
    res = await db.content.delete_one({"id": content_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Content not found")
    return {"ok": True}


# ============ Routes: Revisions ============
@api_router.get("/revisions", response_model=List[Revision])
async def list_revisions():
    docs = await db.revisions.find({}, {"_id": 0}).to_list(1000)
    return docs


@api_router.post("/revisions", response_model=Revision)
async def create_revision(payload: RevisionCreate):
    obj = Revision(**payload.model_dump())
    initial = RevisionVersion(version=1, file_url=payload.file_url or "", note="Initial submission")
    obj.versions = [initial]
    await db.revisions.insert_one(obj.model_dump())
    return obj


@api_router.put("/revisions/{revision_id}", response_model=Revision)
async def update_revision(revision_id: str, payload: RevisionUpdate):
    existing = await db.revisions.find_one({"id": revision_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Revision not found")

    update = {}
    for k in ["title", "client_name", "project", "request", "status", "priority", "file_url"]:
        v = getattr(payload, k)
        if v is not None:
            update[k] = v

    if payload.add_version_note or payload.add_version_url:
        versions = existing.get("versions", []) or []
        next_v = (max([v["version"] for v in versions]) if versions else 0) + 1
        new_version = RevisionVersion(
            version=next_v,
            file_url=payload.add_version_url or "",
            note=payload.add_version_note or "",
        )
        versions.append(new_version.model_dump())
        update["versions"] = versions

    if not update:
        return existing

    res = await db.revisions.find_one_and_update(
        {"id": revision_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    return res


@api_router.delete("/revisions/{revision_id}")
async def delete_revision(revision_id: str):
    res = await db.revisions.delete_one({"id": revision_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Revision not found")
    return {"ok": True}


# ============ Routes: Analytics (mocked) ============
@api_router.get("/analytics/overview")
async def analytics_overview():
    random.seed(42)
    today = datetime.now(timezone.utc).date()
    days = []
    for i in range(30, -1, -1):
        d = today - timedelta(days=i)
        days.append({
            "date": d.isoformat(),
            "views": random.randint(8000, 45000),
            "engagement": round(random.uniform(3.2, 9.8), 2),
            "followers": 24500 + (30 - i) * random.randint(80, 350),
        })

    platforms = [
        {"name": "Instagram", "views": 1248000, "share": 42},
        {"name": "TikTok", "views": 982000, "share": 33},
        {"name": "YouTube", "views": 512000, "share": 17},
        {"name": "Twitter", "views": 232000, "share": 8},
    ]

    top_content = [
        {"title": "How I edit faster in Premiere", "platform": "YouTube", "views": 412800, "engagement": 8.4, "thumbnail": "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=400"},
        {"title": "Color grade like cinema", "platform": "Instagram", "views": 289500, "engagement": 9.1, "thumbnail": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400"},
        {"title": "5 transitions for reels", "platform": "TikTok", "views": 224300, "engagement": 7.6, "thumbnail": "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400"},
        {"title": "Hook in first 3 seconds", "platform": "Instagram", "views": 198100, "engagement": 8.9, "thumbnail": "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=400"},
        {"title": "Sound design tutorial", "platform": "YouTube", "views": 156400, "engagement": 6.8, "thumbnail": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400"},
    ]

    summary = {
        "total_views": sum(d["views"] for d in days),
        "avg_engagement": round(sum(d["engagement"] for d in days) / len(days), 2),
        "follower_growth": days[-1]["followers"] - days[0]["followers"],
        "current_followers": days[-1]["followers"],
    }

    return {
        "summary": summary,
        "daily": days,
        "platforms": platforms,
        "top_content": top_content,
    }


# ============ Routes: Seed ============
@api_router.post("/seed")
async def seed_data():
    # Skip if data already exists
    if await db.clients.count_documents({}) > 0:
        return {"seeded": False, "message": "Data already exists"}

    today = datetime.now(timezone.utc).date()

    clients = [
        Client(name="Aria Chen", company="Lumen Studios", project="Brand Reel Series", status="in_progress", priority="high", deadline=(today + timedelta(days=4)).isoformat(), payment_status="partial", amount=4500, avatar_color="#F97316"),
        Client(name="Marcus Reed", company="Northwave", project="Documentary Edit", status="review", priority="urgent", deadline=(today + timedelta(days=2)).isoformat(), payment_status="unpaid", amount=8200, avatar_color="#3B82F6"),
        Client(name="Sofia Patel", company="Indie Brand Co", project="Product Launch Spots", status="in_progress", priority="medium", deadline=(today + timedelta(days=10)).isoformat(), payment_status="paid", amount=3600, avatar_color="#8B5CF6"),
        Client(name="Diego Alvarez", company="Pulse Music", project="Music Video", status="completed", priority="low", deadline=(today - timedelta(days=3)).isoformat(), payment_status="paid", amount=6800, avatar_color="#10B981"),
        Client(name="Yuki Tanaka", company="Fold Apparel", project="Lookbook Reels", status="on_hold", priority="medium", deadline=(today + timedelta(days=14)).isoformat(), payment_status="unpaid", amount=2400, avatar_color="#EAB308"),
    ]
    await db.clients.insert_many([c.model_dump() for c in clients])

    content = [
        ContentItem(title="3 cuts that save your edit", type="reel", platform="instagram", scheduled_date=(today + timedelta(days=1)).isoformat(), status="editing", hook="Stop wasting hours in Premiere"),
        ContentItem(title="Behind the scenes — Lumen shoot", type="reel", platform="tiktok", scheduled_date=(today + timedelta(days=3)).isoformat(), status="filming"),
        ContentItem(title="My color workflow", type="longform", platform="youtube", scheduled_date=(today + timedelta(days=7)).isoformat(), status="scripting", script="Intro hook → why color matters → my LUTs → grading walkthrough → outro"),
        ContentItem(title="Transitions pack drop", type="post", platform="instagram", scheduled_date=(today + timedelta(days=2)).isoformat(), status="scheduled"),
        ContentItem(title="What I shoot with in 2026", type="reel", platform="instagram", scheduled_date=(today + timedelta(days=5)).isoformat(), status="idea"),
        ContentItem(title="Editing rant", type="short", platform="youtube", scheduled_date=(today - timedelta(days=2)).isoformat(), status="published", uploaded=True),
    ]
    await db.content.insert_many([c.model_dump() for c in content])

    revisions = [
        Revision(title="Scene 4 pacing too slow", client_name="Aria Chen", project="Brand Reel Series", request="Tighten the middle section, drop 2 beats", status="pending", priority="high", versions=[RevisionVersion(version=1, note="Initial cut")]),
        Revision(title="Color tone too warm", client_name="Marcus Reed", project="Documentary Edit", request="Cooler grade on outdoor shots, match interview", status="in_review", priority="urgent", versions=[RevisionVersion(version=1, note="Initial cut"), RevisionVersion(version=2, note="Cooler grade applied")]),
        Revision(title="Logo size on outro", client_name="Sofia Patel", project="Product Launch Spots", request="Increase logo by 20%, hold an extra beat", status="approved", priority="low", versions=[RevisionVersion(version=1, note="Initial"), RevisionVersion(version=2, note="Logo resized"), RevisionVersion(version=3, note="Final approved")]),
        Revision(title="Audio sync drift", client_name="Diego Alvarez", project="Music Video", request="Sync at 1:24 is off by ~3 frames", status="approved", priority="medium", versions=[RevisionVersion(version=1, note="Initial"), RevisionVersion(version=2, note="Synced")]),
        Revision(title="Title card font", client_name="Aria Chen", project="Brand Reel Series", request="Change to Manrope Bold, tighter tracking", status="in_review", priority="medium", versions=[RevisionVersion(version=1, note="Original font")]),
    ]
    await db.revisions.insert_many([r.model_dump() for r in revisions])

    return {"seeded": True, "clients": len(clients), "content": len(content), "revisions": len(revisions)}


@api_router.get("/")
async def root():
    return {"message": "Creator Studio API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    mongo_client.close()
