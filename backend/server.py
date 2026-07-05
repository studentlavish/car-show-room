from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import csv
import logging
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt as pyjwt
from openpyxl import Workbook
from reportlab.lib.pagesizes import letter, landscape
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT config
JWT_SECRET = os.environ.get('JWT_SECRET', 'rdx-showroom-super-secret-key-change-in-prod')
JWT_ALGO = 'HS256'
JWT_EXP_HOURS = 24 * 7  # 7 days

app = FastAPI(title="RDX Car Showroom Management API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ---------------- Models ----------------

def now_utc():
    return datetime.now(timezone.utc)

def iso_now():
    return now_utc().isoformat()


class UserModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    username: str
    role: Literal["Admin", "Manager", "Security Guard"] = "Admin"
    status: Literal["Active", "Inactive"] = "Active"
    last_login: Optional[str] = None
    created_at: str = Field(default_factory=iso_now)


class LoginRequest(BaseModel):
    username: str
    password: str
    remember_me: bool = False


class VehicleModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_name: str
    vehicle_number: str
    contact_number: str
    vehicle_model: Optional[str] = None
    entry_time: str = Field(default_factory=iso_now)
    exit_time: Optional[str] = None
    status: Literal["inside", "exited", "pending"] = "inside"
    notes: Optional[str] = None
    created_at: str = Field(default_factory=iso_now)


class VehicleCreate(BaseModel):
    owner_name: str
    vehicle_number: str
    contact_number: str
    vehicle_model: Optional[str] = None
    entry_time: Optional[str] = None
    status: Literal["inside", "exited", "pending"] = "inside"
    notes: Optional[str] = None


class VehicleUpdate(BaseModel):
    owner_name: Optional[str] = None
    vehicle_number: Optional[str] = None
    contact_number: Optional[str] = None
    vehicle_model: Optional[str] = None
    entry_time: Optional[str] = None
    exit_time: Optional[str] = None
    status: Optional[Literal["inside", "exited", "pending"]] = None
    notes: Optional[str] = None


class SettingsModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "singleton"
    company_name: str = "RDX Car Showroom"
    company_address: str = "Downtown Business District"
    company_phone: str = "+1 555 0100"
    company_email: str = "contact@rdx-showroom.com"
    camera_ip: str = "192.168.1.100"
    camera_port: str = "8080"
    camera_status: Literal["online", "offline"] = "online"
    auto_delete_days: int = 180
    whatsapp_report_time: str = "18:00"
    backup_enabled: bool = True
    backup_frequency: Literal["daily", "weekly", "monthly"] = "daily"
    updated_at: str = Field(default_factory=iso_now)


class UserCreate(BaseModel):
    name: str
    username: str
    password: str
    role: Literal["Admin", "Manager", "Security Guard"] = "Manager"


# ---------------- Auth Helpers ----------------

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False

def create_token(user_id: str, remember_me: bool = False) -> str:
    exp_hours = JWT_EXP_HOURS if remember_me else 24
    payload = {
        "sub": user_id,
        "exp": now_utc() + timedelta(hours=exp_hours),
        "iat": now_utc(),
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = pyjwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGO])
        user_id = payload.get("sub")
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ---------------- Seed Data ----------------

async def seed_data():
    # Admin
    if not await db.users.find_one({"username": "admin"}):
        admin = UserModel(name="RDX Administrator", username="admin", role="Admin", status="Active")
        doc = admin.model_dump()
        doc["password_hash"] = hash_password("admin123")
        await db.users.insert_one(doc)

        for u in [
            {"name": "Michael Chen", "username": "manager", "role": "Manager", "password": "manager123"},
            {"name": "Sarah Rodriguez", "username": "guard", "role": "Security Guard", "password": "guard123"},
            {"name": "David Kumar", "username": "guard2", "role": "Security Guard", "password": "guard123"},
        ]:
            u_model = UserModel(name=u["name"], username=u["username"], role=u["role"], status="Active")
            d = u_model.model_dump()
            d["password_hash"] = hash_password(u["password"])
            await db.users.insert_one(d)

    # Settings
    if not await db.settings.find_one({"id": "singleton"}):
        await db.settings.insert_one(SettingsModel().model_dump())

    # Vehicles seed
    count = await db.vehicles.count_documents({})
    if count == 0:
        import random
        owners = [
            "James Wilson", "Emma Thompson", "Liam Garcia", "Olivia Martinez", "Noah Anderson",
            "Ava Robinson", "William Clark", "Sophia Lewis", "Benjamin Walker", "Isabella Hall",
            "Lucas Young", "Mia Allen", "Henry King", "Charlotte Wright", "Alexander Scott",
            "Amelia Green", "Daniel Adams", "Harper Baker", "Matthew Nelson", "Evelyn Carter",
            "Sebastian Perez", "Abigail Turner", "Jack Phillips", "Emily Campbell", "Owen Parker",
        ]
        models = ["Tesla Model S", "BMW M5", "Mercedes S-Class", "Audi RS7", "Porsche Panamera",
                  "Range Rover Sport", "Lexus LS 500", "Genesis G90", "Cadillac Escalade",
                  "Maserati Ghibli", "Jaguar F-Type", "Bentley Continental"]
        statuses = ["inside", "inside", "inside", "exited", "exited", "pending"]
        docs = []
        for i in range(28):
            entry_offset_hours = random.uniform(0.5, 24 * 20)
            entry = now_utc() - timedelta(hours=entry_offset_hours)
            status_v = random.choice(statuses)
            exit_time = None
            if status_v == "exited":
                exit_time = (entry + timedelta(hours=random.uniform(0.5, 8))).isoformat()
            v = VehicleModel(
                owner_name=random.choice(owners),
                vehicle_number=f"{random.choice(['NY','CA','TX','FL','WA'])}-{random.randint(100,999)}-{random.choice(['ABC','XYZ','RDX','LUX','PRO'])}",
                contact_number=f"+1 {random.randint(200,999)} {random.randint(100,999)} {random.randint(1000,9999)}",
                vehicle_model=random.choice(models),
                entry_time=entry.isoformat(),
                exit_time=exit_time,
                status=status_v,
                created_at=entry.isoformat(),
            )
            docs.append(v.model_dump())
        if docs:
            await db.vehicles.insert_many(docs)


# ---------------- Cleanup task ----------------

async def cleanup_old_records():
    while True:
        try:
            settings = await db.settings.find_one({"id": "singleton"}, {"_id": 0})
            days = (settings or {}).get("auto_delete_days", 180)
            cutoff = (now_utc() - timedelta(days=days)).isoformat()
            await db.vehicles.delete_many({"created_at": {"$lt": cutoff}})
        except Exception as e:
            logging.error(f"Cleanup task error: {e}")
        await asyncio.sleep(60 * 60 * 24)  # daily


# ---------------- Routes ----------------

@api_router.get("/")
async def root():
    return {"message": "RDX Car Showroom API", "version": "1.0.0"}


@api_router.post("/auth/login")
async def login(payload: LoginRequest):
    user = await db.users.find_one({"username": payload.username.lower()})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    if user.get("role") != "Admin":
        raise HTTPException(status_code=403, detail="Admin access only")
    await db.users.update_one({"id": user["id"]}, {"$set": {"last_login": iso_now()}})
    token = create_token(user["id"], payload.remember_me)
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "username": user["username"],
            "role": user["role"],
        },
    }


@api_router.get("/auth/me")
async def me(current_user=Depends(get_current_user)):
    return current_user


@api_router.get("/dashboard/stats")
async def dashboard_stats(current_user=Depends(get_current_user)):
    now = now_utc()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    yesterday_start = today_start - timedelta(days=1)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    total = await db.vehicles.count_documents({})
    inside = await db.vehicles.count_documents({"status": "inside"})
    today_entry = await db.vehicles.count_documents({"entry_time": {"$gte": today_start.isoformat()}})
    today_exit = await db.vehicles.count_documents({"exit_time": {"$gte": today_start.isoformat(), "$ne": None}})
    yesterday_entry = await db.vehicles.count_documents({
        "entry_time": {"$gte": yesterday_start.isoformat(), "$lt": today_start.isoformat()}
    })
    yesterday_exit = await db.vehicles.count_documents({
        "exit_time": {"$gte": yesterday_start.isoformat(), "$lt": today_start.isoformat()}
    })
    monthly = await db.vehicles.count_documents({"entry_time": {"$gte": month_start.isoformat()}})
    prev_month_start = (month_start - timedelta(days=1)).replace(day=1)
    prev_monthly = await db.vehicles.count_documents({
        "entry_time": {"$gte": prev_month_start.isoformat(), "$lt": month_start.isoformat()}
    })

    def pct(cur, prev):
        if prev == 0:
            return 100.0 if cur > 0 else 0.0
        return round(((cur - prev) / prev) * 100, 1)

    # 7-day trend for each key stat
    async def daily_series(field: str, days: int = 7):
        series = []
        for i in range(days - 1, -1, -1):
            day_start = today_start - timedelta(days=i)
            day_end = day_start + timedelta(days=1)
            c = await db.vehicles.count_documents({
                field: {"$gte": day_start.isoformat(), "$lt": day_end.isoformat()}
            })
            series.append(c)
        return series

    entry_trend = await daily_series("entry_time")
    exit_trend = await daily_series("exit_time")

    return {
        "today_entry": {"value": today_entry, "change": pct(today_entry, yesterday_entry), "trend": entry_trend},
        "today_exit": {"value": today_exit, "change": pct(today_exit, yesterday_exit), "trend": exit_trend},
        "cars_inside": {"value": inside, "change": pct(inside, max(inside - 3, 0)), "trend": [max(inside - x, 0) for x in [6, 5, 4, 3, 2, 1, 0]]},
        "total_vehicles": {"value": total, "change": pct(total, max(total - 5, 0)), "trend": entry_trend},
        "visitors_today": {"value": today_entry + today_exit, "change": pct(today_entry + today_exit, yesterday_entry + yesterday_exit), "trend": [a + b for a, b in zip(entry_trend, exit_trend)]},
        "monthly_visitors": {"value": monthly, "change": pct(monthly, prev_monthly), "trend": entry_trend},
    }


@api_router.get("/vehicles")
async def list_vehicles(
    search: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    limit: int = 200,
    current_user=Depends(get_current_user),
):
    query = {}
    if search:
        query["$or"] = [
            {"vehicle_number": {"$regex": search, "$options": "i"}},
            {"owner_name": {"$regex": search, "$options": "i"}},
            {"contact_number": {"$regex": search, "$options": "i"}},
        ]
    if status_filter and status_filter != "all":
        query["status"] = status_filter
    if date_from or date_to:
        r = {}
        if date_from:
            r["$gte"] = date_from
        if date_to:
            r["$lte"] = date_to
        query["entry_time"] = r
    docs = await db.vehicles.find(query, {"_id": 0}).sort("entry_time", -1).to_list(limit)
    return docs


@api_router.post("/vehicles")
async def create_vehicle(payload: VehicleCreate, current_user=Depends(get_current_user)):
    v = VehicleModel(**payload.model_dump(exclude_unset=True))
    if payload.entry_time is None:
        v.entry_time = iso_now()
    await db.vehicles.insert_one(v.model_dump())
    return v.model_dump()


@api_router.get("/vehicles/{vehicle_id}")
async def get_vehicle(vehicle_id: str, current_user=Depends(get_current_user)):
    doc = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return doc


@api_router.put("/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: str, payload: VehicleUpdate, current_user=Depends(get_current_user)):
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if updates.get("status") == "exited" and not updates.get("exit_time"):
        updates["exit_time"] = iso_now()
    if not updates:
        raise HTTPException(status_code=400, detail="No updates")
    res = await db.vehicles.update_one({"id": vehicle_id}, {"$set": updates})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    doc = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    return doc


@api_router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str, current_user=Depends(get_current_user)):
    res = await db.vehicles.delete_one({"id": vehicle_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"deleted": True}


@api_router.get("/analytics/overview")
async def analytics_overview(current_user=Depends(get_current_user)):
    now = now_utc()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)

    # Daily (last 7 days)
    daily = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        d_next = d + timedelta(days=1)
        entries = await db.vehicles.count_documents({"entry_time": {"$gte": d.isoformat(), "$lt": d_next.isoformat()}})
        exits = await db.vehicles.count_documents({"exit_time": {"$gte": d.isoformat(), "$lt": d_next.isoformat()}})
        daily.append({"label": d.strftime("%a"), "date": d.strftime("%Y-%m-%d"), "entries": entries, "exits": exits})

    # Weekly (last 8 weeks)
    weekly = []
    week_start = today - timedelta(days=today.weekday())
    for i in range(7, -1, -1):
        ws = week_start - timedelta(weeks=i)
        we = ws + timedelta(weeks=1)
        entries = await db.vehicles.count_documents({"entry_time": {"$gte": ws.isoformat(), "$lt": we.isoformat()}})
        exits = await db.vehicles.count_documents({"exit_time": {"$gte": ws.isoformat(), "$lt": we.isoformat()}})
        weekly.append({"label": f"W{ws.isocalendar()[1]}", "entries": entries, "exits": exits})

    # Monthly (last 6 months)
    monthly = []
    for i in range(5, -1, -1):
        month_ref = (today.replace(day=1) - timedelta(days=1) * i * 30)
        ms = month_ref.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        # compute next month start
        if ms.month == 12:
            me = ms.replace(year=ms.year + 1, month=1)
        else:
            me = ms.replace(month=ms.month + 1)
        entries = await db.vehicles.count_documents({"entry_time": {"$gte": ms.isoformat(), "$lt": me.isoformat()}})
        exits = await db.vehicles.count_documents({"exit_time": {"$gte": ms.isoformat(), "$lt": me.isoformat()}})
        monthly.append({"label": ms.strftime("%b"), "entries": entries, "exits": exits})

    # Pie: entry vs exit vs pending
    inside = await db.vehicles.count_documents({"status": "inside"})
    exited = await db.vehicles.count_documents({"status": "exited"})
    pending = await db.vehicles.count_documents({"status": "pending"})

    return {
        "daily": daily,
        "weekly": weekly,
        "monthly": monthly,
        "distribution": [
            {"name": "Inside", "value": inside, "color": "#10B981"},
            {"name": "Exited", "value": exited, "color": "#64748B"},
            {"name": "Pending", "value": pending, "color": "#F59E0B"},
        ],
    }


@api_router.get("/settings")
async def get_settings(current_user=Depends(get_current_user)):
    s = await db.settings.find_one({"id": "singleton"}, {"_id": 0})
    if not s:
        s = SettingsModel().model_dump()
        await db.settings.insert_one(dict(s))
    return s


@api_router.put("/settings")
async def update_settings(payload: dict, current_user=Depends(get_current_user)):
    payload["updated_at"] = iso_now()
    await db.settings.update_one({"id": "singleton"}, {"$set": payload}, upsert=True)
    s = await db.settings.find_one({"id": "singleton"}, {"_id": 0})
    return s


@api_router.get("/users")
async def list_users(current_user=Depends(get_current_user)):
    docs = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(200)
    return docs


@api_router.post("/users")
async def create_user(payload: UserCreate, current_user=Depends(get_current_user)):
    exists = await db.users.find_one({"username": payload.username.lower()})
    if exists:
        raise HTTPException(status_code=400, detail="Username already exists")
    u = UserModel(name=payload.name, username=payload.username.lower(), role=payload.role, status="Active")
    doc = u.model_dump()
    doc["password_hash"] = hash_password(payload.password)
    await db.users.insert_one(doc)
    return u.model_dump()


@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user=Depends(get_current_user)):
    if user_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete self")
    res = await db.users.delete_one({"id": user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}


# ---------- Reports & Exports ----------

def _report_range(period: str):
    now = now_utc()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == "daily":
        start = today
        end = today + timedelta(days=1)
    elif period == "weekly":
        start = today - timedelta(days=today.weekday())
        end = start + timedelta(weeks=1)
    elif period == "monthly":
        start = today.replace(day=1)
        if start.month == 12:
            end = start.replace(year=start.year + 1, month=1)
        else:
            end = start.replace(month=start.month + 1)
    else:
        start = today
        end = today + timedelta(days=1)
    return start, end


@api_router.get("/reports/export")
async def export_report(
    period: Literal["daily", "weekly", "monthly"] = "daily",
    format: Literal["csv", "excel", "pdf"] = "csv",
    current_user=Depends(get_current_user),
):
    start, end = _report_range(period)
    docs = await db.vehicles.find(
        {"entry_time": {"$gte": start.isoformat(), "$lt": end.isoformat()}},
        {"_id": 0},
    ).sort("entry_time", -1).to_list(5000)

    filename_base = f"rdx-{period}-report-{now_utc().strftime('%Y%m%d')}"
    headers = ["Vehicle Number", "Owner Name", "Contact", "Vehicle Model", "Entry Time", "Exit Time", "Status"]

    def row_of(d):
        return [
            d.get("vehicle_number", ""),
            d.get("owner_name", ""),
            d.get("contact_number", ""),
            d.get("vehicle_model", ""),
            d.get("entry_time", ""),
            d.get("exit_time", "") or "-",
            d.get("status", ""),
        ]

    if format == "csv":
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(headers)
        for d in docs:
            writer.writerow(row_of(d))
        data = buf.getvalue().encode("utf-8")
        return StreamingResponse(
            io.BytesIO(data),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.csv"},
        )

    if format == "excel":
        wb = Workbook()
        ws = wb.active
        ws.title = f"{period.title()} Report"
        ws.append(headers)
        for d in docs:
            ws.append(row_of(d))
        buf = io.BytesIO()
        wb.save(buf)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.xlsx"},
        )

    if format == "pdf":
        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=landscape(letter), title=f"RDX {period.title()} Report")
        styles = getSampleStyleSheet()
        elements = [
            Paragraph(f"<b>RDX Car Showroom - {period.title()} Report</b>", styles["Title"]),
            Paragraph(f"Generated: {now_utc().strftime('%Y-%m-%d %H:%M UTC')}", styles["Normal"]),
            Spacer(1, 12),
        ]
        table_data = [headers] + [row_of(d) for d in docs]
        t = Table(table_data, repeatRows=1)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2563EB')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 0.25, colors.HexColor('#CBD5E1')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.whitesmoke, colors.white]),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        elements.append(t)
        doc.build(elements)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename_base}.pdf"},
        )

# ---------------- App wiring ----------------


    # Unreachable under Literal validation, but keeps static analysis happy.
    raise HTTPException(status_code=400, detail="Unsupported export format")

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


@app.on_event("startup")
async def startup_event():
    await seed_data()
    asyncio.create_task(cleanup_old_records())


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
