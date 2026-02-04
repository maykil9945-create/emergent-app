from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    field: Optional[Literal["Sayısal", "EA", "Sözel"]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProfileCreate(BaseModel):
    name: str
    field: Optional[Literal["Sayısal", "EA", "Sözel"]] = None

class ProgramTask(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    profile_id: str
    subject: str
    topic: str
    duration_minutes: int
    day: int  # 0-6 (Monday-Sunday)
    completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProgramTaskCreate(BaseModel):
    profile_id: str
    subject: str
    topic: str
    duration_minutes: int
    day: int

class ProgramTaskUpdate(BaseModel):
    subject: Optional[str] = None
    topic: Optional[str] = None
    duration_minutes: Optional[int] = None
    day: Optional[int] = None
    completed: Optional[bool] = None

class Room(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    room_code: str
    room_name: str
    owner_name: str
    owner_profile_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RoomCreate(BaseModel):
    room_name: str
    owner_name: str
    owner_profile_id: Optional[str] = None

class GenerateProgramRequest(BaseModel):
    profile_id: str
    goal: Literal["TYT", "AYT", "TYT + AYT"]
    daily_hours: Literal["1-2", "2-4", "4+"]
    weekly_days: int

# ============ HELPER FUNCTIONS ============

def generate_room_code() -> str:
    import random
    import string
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

def generate_study_program(goal: str, daily_hours: str, weekly_days: int, profile_id: str) -> List[dict]:
    # Basit kural bazlı program oluşturma
    hours_map = {"1-2": 1.5, "2-4": 3, "4+": 5}
    daily_minutes = int(hours_map[daily_hours] * 60)
    
    # TYT dersler
    tyt_subjects = [
        {"subject": "Matematik", "topics": ["Sayılar", "Denklemler", "Geometri"], "weight": 0.25},
        {"subject": "Türkçe", "topics": ["Sözcük", "Cümle", "Paragraf"], "weight": 0.20},
        {"subject": "Fen", "topics": ["Fizik", "Kimya", "Biyoloji"], "weight": 0.25},
        {"subject": "Sosyal", "topics": ["Tarih", "Coğrafya", "Felsefe"], "weight": 0.30}
    ]
    
    # AYT dersler
    ayt_subjects = [
        {"subject": "Matematik", "topics": ["İntegral", "Limit", "Olasılık"], "weight": 0.30},
        {"subject": "Fizik", "topics": ["Mekanik", "Elektrik", "Optik"], "weight": 0.25},
        {"subject": "Kimya", "topics": ["Organik", "Kimyasal Tepkime", "Asit-Baz"], "weight": 0.25},
        {"subject": "Biyoloji", "topics": ["Hücre", "Genetik", "Ekosistem"], "weight": 0.20}
    ]
    
    tasks = []
    
    if goal == "TYT":
        subjects = tyt_subjects
    elif goal == "AYT":
        subjects = ayt_subjects
    else:  # TYT + AYT
        subjects = tyt_subjects + ayt_subjects
        # Normalize weights
        total_weight = sum(s["weight"] for s in subjects)
        for s in subjects:
            s["weight"] = s["weight"] / total_weight * 0.5  # Her birinin yarısı
    
    # Haftalık günlere dağıt
    for day in range(weekly_days):
        day_minutes = daily_minutes
        
        for subject in subjects:
            minutes = int(day_minutes * subject["weight"])
            if minutes > 0:
                topic = subject["topics"][day % len(subject["topics"])]
                tasks.append({
                    "profile_id": profile_id,
                    "subject": subject["subject"],
                    "topic": topic,
                    "duration_minutes": minutes,
                    "day": day,
                    "completed": False
                })
    
    return tasks

# ============ ENDPOINTS ============

@api_router.get("/")
async def root():
    return {"message": "Neuron Spark API"}

# Profil endpoints
@api_router.post("/profiles", response_model=Profile)
async def create_profile(input: ProfileCreate):
    if not input.name or input.name.strip() == "":
        raise HTTPException(status_code=400, detail="İsim boş olamaz")
    
    profile = Profile(**input.model_dump())
    doc = profile.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.profiles.insert_one(doc)
    return profile

@api_router.get("/profiles/{profile_id}", response_model=Profile)
async def get_profile(profile_id: str):
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    if isinstance(profile['created_at'], str):
        profile['created_at'] = datetime.fromisoformat(profile['created_at'])
    return profile

@api_router.put("/profiles/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, input: ProfileCreate):
    if not input.name or input.name.strip() == "":
        raise HTTPException(status_code=400, detail="İsim boş olamaz")
    
    result = await db.profiles.update_one(
        {"id": profile_id},
        {"$set": input.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    return await get_profile(profile_id)

# Program endpoints
@api_router.post("/programs/generate")
async def generate_program(input: GenerateProgramRequest):
    tasks = generate_study_program(input.goal, input.daily_hours, input.weekly_days, input.profile_id)
    
    # Önce eski programı sil
    await db.program_tasks.delete_many({"profile_id": input.profile_id})
    
    # Yeni programı ekle
    if tasks:
        for task in tasks:
            task_obj = ProgramTask(**task)
            doc = task_obj.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.program_tasks.insert_one(doc)
    
    return {"message": "Program oluşturuldu", "task_count": len(tasks)}

@api_router.get("/programs/{profile_id}", response_model=List[ProgramTask])
async def get_program(profile_id: str):
    tasks = await db.program_tasks.find({"profile_id": profile_id}, {"_id": 0}).to_list(1000)
    for task in tasks:
        if isinstance(task['created_at'], str):
            task['created_at'] = datetime.fromisoformat(task['created_at'])
    return tasks

@api_router.post("/programs/tasks", response_model=ProgramTask)
async def create_task(input: ProgramTaskCreate):
    task = ProgramTask(**input.model_dump())
    doc = task.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.program_tasks.insert_one(doc)
    return task

@api_router.put("/programs/tasks/{task_id}", response_model=ProgramTask)
async def update_task(task_id: str, input: ProgramTaskUpdate):
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="Güncellenecek alan yok")
    
    result = await db.program_tasks.update_one(
        {"id": task_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Görev bulunamadı")
    
    task = await db.program_tasks.find_one({"id": task_id}, {"_id": 0})
    if isinstance(task['created_at'], str):
        task['created_at'] = datetime.fromisoformat(task['created_at'])
    return task

@api_router.delete("/programs/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.program_tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Görev bulunamadı")
    return {"message": "Görev silindi"}

# Oda endpoints
@api_router.post("/rooms", response_model=Room)
async def create_room(input: RoomCreate):
    if not input.room_name or input.room_name.strip() == "":
        raise HTTPException(status_code=400, detail="Oda adı boş olamaz")
    if not input.owner_name or input.owner_name.strip() == "":
        raise HTTPException(status_code=400, detail="İsim boş olamaz")
    
    room_code = generate_room_code()
    room = Room(room_code=room_code, **input.model_dump())
    doc = room.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.rooms.insert_one(doc)
    return room

@api_router.get("/rooms", response_model=List[Room])
async def get_rooms():
    rooms = await db.rooms.find({}, {"_id": 0}).to_list(1000)
    for room in rooms:
        if isinstance(room['created_at'], str):
            room['created_at'] = datetime.fromisoformat(room['created_at'])
    return rooms

@api_router.get("/rooms/{room_code}", response_model=Room)
async def get_room(room_code: str):
    room = await db.rooms.find_one({"room_code": room_code}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Oda bulunamadı")
    if isinstance(room['created_at'], str):
        room['created_at'] = datetime.fromisoformat(room['created_at'])
    return room

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()