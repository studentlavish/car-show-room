# 🚗 RDX Car Showroom — Complete Beginner Guide (Hindi/Hinglish)

Ye guide follow karke aap **apne laptop pe VS Code me** poora project bana sakoge, ek-ek file ban ke.

---

## 📋 Phase 1 — Prerequisites (Software Install)

### 1.1 Ye 4 cheezein install karo (ek-ek karke):

| Software | Kyu | Download Link |
|----------|-----|---------------|
| **Node.js** (v20 LTS) | Frontend chalane ke liye | https://nodejs.org/ |
| **Python** (3.11+) | Backend chalane ke liye | https://www.python.org/downloads/ |
| **MongoDB Community** | Database | https://www.mongodb.com/try/download/community |
| **VS Code** | Code likhne ke liye | https://code.visualstudio.com/ |

### 1.2 Install verify karo (Terminal / CMD kholo):
```bash
node --version    # v20.x.x aana chahiye
python --version  # 3.11+ aana chahiye
mongod --version  # MongoDB version aana chahiye
```

### 1.3 VS Code Extensions (recommended):
- **Python** (Microsoft)
- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **Prettier**

### 1.4 Yarn install karo (Node ke saath aata hai):
```bash
npm install -g yarn
yarn --version
```

---

## 📁 Phase 2 — Folder Structure Banao

### 2.1 Terminal kholo aur run karo:
```bash
# Desktop pe project folder banao
cd Desktop
mkdir rdx-showroom
cd rdx-showroom

# 2 folders — ek backend, ek frontend
mkdir backend
mkdir frontend

# VS Code me kholo
code .
```

Aap ka folder structure aisa dikhega:
```
rdx-showroom/
├── backend/
└── frontend/
```

---

## 🐍 Phase 3 — Backend Setup (FastAPI + MongoDB)

### 3.1 Backend folder me terminal kholo (VS Code me `Ctrl+~`):
```bash
cd backend
```

### 3.2 Python virtual environment banao:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

> Ab terminal me `(venv)` prefix dikhega — matlab virtual env active hai ✅

### 3.3 Libraries install karo:
```bash
pip install fastapi uvicorn motor pydantic python-dotenv bcrypt pyjwt python-multipart openpyxl reportlab
```

### 3.4 `backend/requirements.txt` file banao:
```txt
fastapi==0.110.1
uvicorn==0.25.0
motor==3.3.1
pydantic>=2.6.4
python-dotenv>=1.0.1
bcrypt==4.1.3
pyjwt>=2.10.1
python-multipart>=0.0.9
openpyxl>=3.1.5
reportlab>=4.0.0
```

### 3.5 `backend/.env` file banao (values apni):
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=rdx_showroom
JWT_SECRET=my-super-secret-key-change-this
CORS_ORIGINS=http://localhost:5173
```

### 3.6 `backend/server.py` file banao:
Iska complete code aap ke Emergent project me pehle se hai — location: `/app/backend/server.py`. Copy karo poora content.

**Ya minimum working version yahan hai (short):**
```python
from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
import bcrypt, jwt as pyjwt, os, uuid

load_dotenv()

app = FastAPI()
api = APIRouter(prefix="/api")
security = HTTPBearer()

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
JWT_SECRET = os.environ['JWT_SECRET']

def hash_pw(p): return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()
def verify_pw(p, h): return bcrypt.checkpw(p.encode(), h.encode())
def make_token(uid):
    return pyjwt.encode({"sub": uid, "exp": datetime.now(timezone.utc) + timedelta(days=7)}, JWT_SECRET, "HS256")

async def current_user(cred: HTTPAuthorizationCredentials = Depends(security)):
    try:
        p = pyjwt.decode(cred.credentials, JWT_SECRET, ["HS256"])
        u = await db.users.find_one({"id": p["sub"]}, {"_id": 0, "password_hash": 0})
        if not u: raise HTTPException(401, "User not found")
        return u
    except: raise HTTPException(401, "Invalid token")

class LoginReq(BaseModel):
    username: str
    password: str

class VehicleIn(BaseModel):
    owner_name: str
    vehicle_number: str
    contact_number: str
    status: str = "inside"

@app.on_event("startup")
async def seed():
    if not await db.users.find_one({"username": "admin"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "name": "Admin", "username": "admin",
            "role": "Admin", "password_hash": hash_pw("admin123"),
            "created_at": datetime.now(timezone.utc).isoformat()
        })

@api.post("/auth/login")
async def login(body: LoginReq):
    u = await db.users.find_one({"username": body.username})
    if not u or not verify_pw(body.password, u["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    return {"token": make_token(u["id"]), "user": {"id": u["id"], "name": u["name"], "role": u["role"]}}

@api.get("/vehicles")
async def list_vehicles(user=Depends(current_user)):
    return await db.vehicles.find({}, {"_id": 0}).to_list(200)

@api.post("/vehicles")
async def add_vehicle(v: VehicleIn, user=Depends(current_user)):
    doc = v.model_dump()
    doc.update({"id": str(uuid.uuid4()), "entry_time": datetime.now(timezone.utc).isoformat()})
    await db.vehicles.insert_one(dict(doc))
    return doc

app.include_router(api)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
```

### 3.7 MongoDB start karo (naya terminal me):
```bash
# Windows: MongoDB Compass kholo ya
mongod

# Mac
brew services start mongodb-community
```

### 3.8 Backend chalao:
```bash
# backend folder me, venv active hone chahiye
uvicorn server:app --reload --port 8001
```

Browser me kholo: `http://localhost:8001/docs` — Swagger UI dikhega ✅

---

## ⚛️ Phase 4 — Frontend Setup (React + Vite + Tailwind)

### 4.1 Naya terminal kholo, frontend folder me jao:
```bash
cd ../frontend
```

### 4.2 Vite project banao:
```bash
yarn create vite . --template react
# Prompt aaye to "Ignore files and continue" choose karo
yarn install
```

### 4.3 Zaroori packages install karo:
```bash
yarn add axios react-router-dom framer-motion lucide-react recharts sonner date-fns @tanstack/react-query
yarn add -D tailwindcss@3 postcss autoprefixer
```

### 4.4 Tailwind setup:
```bash
npx tailwindcss init -p
```

`frontend/tailwind.config.js` update karo:
```js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

`frontend/src/index.css` me poora content replace karo:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: 'Poppins', sans-serif;
  background: #0F172A;
  color: white;
}
```

### 4.5 `frontend/.env` file banao:
```env
VITE_API_URL=http://localhost:8001
```

### 4.6 `frontend/src/App.jsx` — minimum working code:
```jsx
import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [vehicles, setVehicles] = useState([]);
  const [creds, setCreds] = useState({ username: "admin", password: "admin123" });

  const login = async () => {
    const r = await axios.post(`${API}/api/auth/login`, creds);
    localStorage.setItem("token", r.data.token);
    setToken(r.data.token);
  };

  const loadVehicles = async () => {
    const r = await axios.get(`${API}/api/vehicles`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setVehicles(r.data);
  };

  useEffect(() => { if (token) loadVehicles(); }, [token]);

  if (!token) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white/10 p-8 rounded-xl">
        <h1 className="text-2xl mb-4">RDX Login</h1>
        <input className="block w-full p-2 mb-2 bg-white/10 rounded"
          value={creds.username} onChange={e => setCreds({...creds, username: e.target.value})} />
        <input className="block w-full p-2 mb-4 bg-white/10 rounded" type="password"
          value={creds.password} onChange={e => setCreds({...creds, password: e.target.value})} />
        <button className="w-full p-2 bg-blue-600 rounded" onClick={login}>Login</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl mb-6">RDX Dashboard</h1>
      <button className="mb-4 px-4 py-2 bg-red-600 rounded"
        onClick={() => { localStorage.clear(); setToken(null); }}>Logout</button>
      <div className="grid gap-3">
        {vehicles.map(v => (
          <div key={v.id} className="bg-white/5 p-4 rounded">
            <div className="font-bold">{v.vehicle_number}</div>
            <div className="text-sm text-slate-400">{v.owner_name} · {v.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 4.7 Frontend chalao:
```bash
yarn dev
```

Browser me kholo: `http://localhost:5173` — Login page dikhega ✅

Login karo `admin` / `admin123` se → Dashboard dikhega.

---

## 🎯 Phase 5 — Full Features Ke Liye

Basic app chal jaye to advanced features add karo. **Har feature ka complete code Emergent ke `/app` folder me pehle se hai** — bas copy karna hai:

### Frontend Files (in `/app/frontend/src/`):
| File | Kya karta hai |
|------|---------------|
| `pages/Login.jsx` | Beautiful login page |
| `pages/Dashboard.jsx` | 6 stat cards + camera + recent vehicles |
| `pages/VehicleRecords.jsx` | Full CRUD table |
| `pages/Analytics.jsx` | 4 charts (recharts) |
| `pages/Reports.jsx` | Excel/PDF/CSV export |
| `pages/Settings.jsx` | Settings form |
| `pages/Users.jsx` | User management |
| `pages/LiveMonitoring.jsx` | 6-camera grid |
| `layouts/DashboardLayout.jsx` | Sidebar + top nav |
| `context/AuthContext.jsx` | Auth state |
| `lib/api.js` | Axios config |

### Backend File:
- `/app/backend/server.py` — poora backend ek hi file me hai (~600 lines). Bas copy karo.

### Import Path Fix (Vite ke liye):
Emergent CRA use karta hai (imports `@/App` style), aap Vite use karoge (imports `./App` style). Ye badlav:
- `from "@/App"` → `from "./App"`
- `from "@/index.css"` → `from "./index.css"`
- `from "../components/ui/..."` — ye same rahega

### Shadcn UI Components Setup (Vite ke liye):
```bash
# frontend folder me
yarn dlx shadcn@latest init
# Style: Default, Base color: Slate, CSS variables: Yes

# Components add karo
yarn dlx shadcn@latest add button input dialog select switch dropdown-menu skeleton
```

---

## 🚀 Phase 6 — Run Commands (Daily Use)

**Har baar project run karne ke liye 3 terminals kholne padenge:**

### Terminal 1 — MongoDB:
```bash
mongod
```

### Terminal 2 — Backend:
```bash
cd rdx-showroom/backend
venv\Scripts\activate    # Windows
# source venv/bin/activate    # Mac
uvicorn server:app --reload --port 8001
```

### Terminal 3 — Frontend:
```bash
cd rdx-showroom/frontend
yarn dev
```

Browser: `http://localhost:5173`
Login: `admin` / `admin123`

---

## 🐛 Common Errors & Fixes

| Error | Fix |
|-------|-----|
| `ModuleNotFoundError: No module named 'fastapi'` | `venv` activate karo, phir `pip install -r requirements.txt` |
| `MongoServerError: connect ECONNREFUSED` | MongoDB start nahi hai — `mongod` chalao |
| `CORS error` in browser | Backend `.env` me `CORS_ORIGINS` me frontend URL add karo |
| `401 Unauthorized` | Token expire ho gaya — logout karke wapas login |
| Frontend port 5173 busy | `yarn dev --port 3000` use karo |
| `bcrypt` install error on Windows | `pip install bcrypt --no-cache-dir` |

---

## 📦 Phase 7 — Advanced Features (Baad me add karo)

Ye features Emergent app me pehle se hain, aap step by step add kar sakte ho:

1. **JWT + role-based auth** (Admin/Manager/Guard) — `server.py` me hai
2. **Reports export** (Excel via `openpyxl`, PDF via `reportlab`, CSV native)
3. **Analytics with Recharts** — bar/line/pie charts
4. **180-day auto-delete** — `asyncio.create_task` background job
5. **Glassmorphism UI** — `bg-white/5 backdrop-blur-xl border-white/10`
6. **Framer Motion animations** — page transitions, card stagger
7. **Live camera placeholder** — background image + scan-line animation

### Real AI Features (bonus):
- **YOLOv11 / OpenCV** — real number plate detection (needs GPU for speed)
- **PaddleOCR / EasyOCR** — plate text extraction
- **Twilio WhatsApp** — daily report auto-send
- **RTSP camera stream** — real CCTV integration

Ye advanced hain — pehle basic MVP fully working karo, phir ek-ek add karna.

---

## 📚 Learning Resources (Hindi YouTube)

- **CodeWithHarry** — React, Python, MongoDB basics
- **Thapa Technical** — React + Node fullstack
- **Apna College** — Web dev fundamentals
- **Kunal Kushwaha** — DSA + backend

Search karo:
- "FastAPI tutorial hindi"
- "React vite setup hindi"
- "MongoDB CRUD hindi"
- "JWT authentication hindi"

---

## ✅ Final Checklist

Aap ka project complete tab hoga jab:
- [ ] Node, Python, MongoDB installed
- [ ] `backend/server.py` chal raha hai port 8001 pe
- [ ] `frontend/src/App.jsx` chal raha hai port 5173 pe
- [ ] Login working with `admin/admin123`
- [ ] Vehicles CRUD working
- [ ] Dashboard stats dikh rahe hain
- [ ] Charts render ho rahe hain (Analytics page)
- [ ] Reports download ho rahe hain

---

## 🆘 Stuck? Debug Steps

1. **Backend not starting** → Terminal me error dekho, `pip install` missing package
2. **Frontend not loading** → Browser console kholo (F12), errors dekho
3. **API 404** → Backend chal raha hai kya check karo (`http://localhost:8001/docs`)
4. **Login not working** → Postman/Thunder Client se `POST /api/auth/login` test karo
5. **Nothing works** → `console.log` / `print` daalke debug karo

---

**Bhai aap bilkul kar sakte ho ye — bas ek-ek step follow karna, jaldi mat karna.** ✨

Koi step pe atak jao to specific error/screenshot bhejo — mai debug kar dunga.
