from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta, date
import jwt
import bcrypt
from .database import get_db, init_db

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    employee_id: str
    phone: Optional[str] = None
    department: Optional[str] = None

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    employee_id: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None

class BookingCreate(BaseModel):
    booking_date: date
    shift_time: str
    overtime_hours: int = 0

class BookingUpdate(BaseModel):
    status: str
    slot_id: Optional[int] = None
    admin_notes: Optional[str] = None

class ConcernCreate(BaseModel):
    booking_id: Optional[int] = None
    subject: str
    message: str

class ConcernResponse(BaseModel):
    admin_response: str
    status: str

class SlotUpdate(BaseModel):
    status: str

class VehicleCreate(BaseModel):
    vehicle_type: str
    vehicle_number: str
    make: Optional[str] = None
    model: Optional[str] = None
    color: Optional[str] = None

class VehicleUpdate(BaseModel):
    status: str
    admin_notes: Optional[str] = None

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        db = await get_db()
        cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        user = await cursor.fetchone()
        await db.close()
        
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return dict(user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Routes
@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    db = await get_db()
    cursor = await db.execute("SELECT * FROM users WHERE email = ?", (user_data.email,))
    user = await cursor.fetchone()
    await db.close()
    
    if not user or not bcrypt.checkpw(user_data.password.encode('utf-8'), user['password'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"user_id": user['id'], "role": user['role']})
    
    return {
        "token": token,
        "user": {
            "id": user['id'],
            "email": user['email'],
            "role": user['role'],
            "name": user['name'],
            "employee_id": user['employee_id'],
            "phone": user['phone'],
            "department": user['department']
        }
    }

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    db = await get_db()
    
    cursor = await db.execute("SELECT id FROM users WHERE email = ?", (user_data.email,))
    existing = await cursor.fetchone()
    if existing:
        await db.close()
        raise HTTPException(status_code=400, detail="Email already registered")
    
    cursor = await db.execute("SELECT id FROM users WHERE employee_id = ?", (user_data.employee_id,))
    existing = await cursor.fetchone()
    if existing:
        await db.close()
        raise HTTPException(status_code=400, detail="Employee ID already exists")
    
    hashed_password = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    await db.execute(
        "INSERT INTO users (email, password, role, name, employee_id, phone, department) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (user_data.email, hashed_password, "employee", user_data.name, user_data.employee_id, user_data.phone, user_data.department)
    )
    await db.commit()
    await db.close()
    
    return {"message": "Registration successful"}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.patch("/users/me")
async def update_my_profile(profile_data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    db = await get_db()

    new_name = profile_data.name if profile_data.name is not None else current_user['name']
    new_employee_id = profile_data.employee_id if profile_data.employee_id is not None else current_user['employee_id']
    new_phone = profile_data.phone if profile_data.phone is not None else current_user['phone']
    new_department = profile_data.department if profile_data.department is not None else current_user['department']

    if not new_name or not new_name.strip():
        await db.close()
        raise HTTPException(status_code=400, detail="Name cannot be empty")

    if not new_employee_id or not new_employee_id.strip():
        await db.close()
        raise HTTPException(status_code=400, detail="Employee ID cannot be empty")

    cursor = await db.execute(
        "SELECT id FROM users WHERE employee_id = ? AND id != ?",
        (new_employee_id.strip(), current_user['id'])
    )
    existing = await cursor.fetchone()
    if existing:
        await db.close()
        raise HTTPException(status_code=400, detail="Employee ID already exists")

    await db.execute(
        """
        UPDATE users
        SET name = ?, employee_id = ?, phone = ?, department = ?
        WHERE id = ?
        """,
        (
            new_name.strip(),
            new_employee_id.strip(),
            new_phone.strip() if isinstance(new_phone, str) else new_phone,
            new_department.strip() if isinstance(new_department, str) else new_department,
            current_user['id']
        )
    )
    await db.commit()

    cursor = await db.execute("SELECT id, email, role, name, employee_id, phone, department FROM users WHERE id = ?", (current_user['id'],))
    updated_user = await cursor.fetchone()
    await db.close()

    return dict(updated_user)

# Parking Slots
@api_router.get("/slots")
async def get_slots(current_user: dict = Depends(get_current_user)):
    db = await get_db()
    cursor = await db.execute("SELECT * FROM parking_slots ORDER BY slot_number")
    slots = await cursor.fetchall()
    await db.close()
    return [dict(slot) for slot in slots]

@api_router.get("/slots/available")
async def get_available_slots(booking_date: str, current_user: dict = Depends(get_current_user)):
    db = await get_db()
    
    cursor = await db.execute(
        """
        SELECT s.* FROM parking_slots s
        WHERE s.status = 'available'
        AND s.id NOT IN (
            SELECT slot_id FROM bookings 
            WHERE booking_date = ? AND status = 'approved' AND slot_id IS NOT NULL
        )
        ORDER BY s.slot_number
        """,
        (booking_date,)
    )
    slots = await cursor.fetchall()
    await db.close()
    return [dict(slot) for slot in slots]

@api_router.patch("/slots/{slot_id}")
async def update_slot(slot_id: int, slot_data: SlotUpdate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    await db.execute(
        "UPDATE parking_slots SET status = ? WHERE id = ?",
        (slot_data.status, slot_id)
    )
    await db.commit()
    await db.close()
    return {"message": "Slot updated successfully"}

# Bookings
@api_router.post("/bookings")
async def create_booking(booking_data: BookingCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'employee':
        raise HTTPException(status_code=403, detail="Only employees can create bookings")
    
    if booking_data.booking_date <= date.today():
        raise HTTPException(status_code=400, detail="Booking must be at least 1 day in advance")
    
    db = await get_db()
    
    cursor = await db.execute(
        "SELECT id FROM bookings WHERE user_id = ? AND booking_date = ? AND status != 'rejected'",
        (current_user['id'], booking_data.booking_date)
    )
    existing = await cursor.fetchone()
    if existing:
        await db.close()
        raise HTTPException(status_code=400, detail="You already have a booking for this date")
    
    await db.execute(
        "INSERT INTO bookings (user_id, booking_date, shift_time, overtime_hours, status) VALUES (?, ?, ?, ?, ?)",
        (current_user['id'], booking_data.booking_date, booking_data.shift_time, booking_data.overtime_hours, "pending")
    )
    await db.commit()
    await db.close()
    
    return {"message": "Booking request submitted successfully"}

@api_router.get("/bookings/my-bookings")
async def get_my_bookings(current_user: dict = Depends(get_current_user)):
    db = await get_db()
    cursor = await db.execute(
        """
        SELECT b.*, s.slot_number, s.location, s.floor 
        FROM bookings b
        LEFT JOIN parking_slots s ON b.slot_id = s.id
        WHERE b.user_id = ?
        ORDER BY b.booking_date DESC, b.created_at DESC
        """,
        (current_user['id'],)
    )
    bookings = await cursor.fetchall()
    await db.close()
    return [dict(booking) for booking in bookings]

@api_router.get("/bookings/all")
async def get_all_bookings(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    cursor = await db.execute(
        """
        SELECT b.*, u.name, u.email, u.employee_id, u.phone, u.department, s.slot_number, s.location, s.floor
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        LEFT JOIN parking_slots s ON b.slot_id = s.id
        ORDER BY b.booking_date DESC, b.created_at DESC
        """
    )
    bookings = await cursor.fetchall()
    await db.close()
    return [dict(booking) for booking in bookings]

@api_router.patch("/bookings/{booking_id}")
async def update_booking(booking_id: int, booking_data: BookingUpdate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    
    if booking_data.status == 'approved' and booking_data.slot_id:
        cursor = await db.execute(
            "SELECT id FROM bookings WHERE slot_id = ? AND booking_date = (SELECT booking_date FROM bookings WHERE id = ?) AND status = 'approved' AND id != ?",
            (booking_data.slot_id, booking_id, booking_id)
        )
        conflict = await cursor.fetchone()
        if conflict:
            await db.close()
            raise HTTPException(status_code=400, detail="This slot is already booked for this date")
    
    await db.execute(
        "UPDATE bookings SET status = ?, slot_id = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (booking_data.status, booking_data.slot_id, booking_data.admin_notes, booking_id)
    )
    await db.commit()
    await db.close()
    
    return {"message": "Booking updated successfully"}

@api_router.patch("/bookings/{booking_id}/mark-used")
async def mark_booking_used(booking_id: int, used: bool, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    await db.execute(
        "UPDATE bookings SET used = ? WHERE id = ?",
        (1 if used else 0, booking_id)
    )
    await db.commit()
    await db.close()
    
    return {"message": "Booking usage updated"}

# Concerns
@api_router.post("/concerns")
async def create_concern(concern_data: ConcernCreate, current_user: dict = Depends(get_current_user)):
    db = await get_db()
    await db.execute(
        "INSERT INTO concerns (user_id, booking_id, subject, message, status) VALUES (?, ?, ?, ?, ?)",
        (current_user['id'], concern_data.booking_id, concern_data.subject, concern_data.message, "open")
    )
    await db.commit()
    await db.close()
    return {"message": "Concern submitted successfully"}

@api_router.get("/concerns/my-concerns")
async def get_my_concerns(current_user: dict = Depends(get_current_user)):
    db = await get_db()
    cursor = await db.execute(
        """
        SELECT c.*, b.booking_date, b.shift_time
        FROM concerns c
        LEFT JOIN bookings b ON c.booking_id = b.id
        WHERE c.user_id = ?
        ORDER BY c.created_at DESC
        """,
        (current_user['id'],)
    )
    concerns = await cursor.fetchall()
    await db.close()
    return [dict(concern) for concern in concerns]

@api_router.get("/concerns/all")
async def get_all_concerns(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    cursor = await db.execute(
        """
        SELECT c.*, u.name, u.email, u.employee_id, b.booking_date, b.shift_time
        FROM concerns c
        JOIN users u ON c.user_id = u.id
        LEFT JOIN bookings b ON c.booking_id = b.id
        ORDER BY c.status ASC, c.created_at DESC
        """
    )
    concerns = await cursor.fetchall()
    await db.close()
    return [dict(concern) for concern in concerns]

@api_router.patch("/concerns/{concern_id}")
async def respond_to_concern(concern_id: int, response_data: ConcernResponse, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    resolved_at = datetime.now().isoformat() if response_data.status == 'resolved' else None
    await db.execute(
        "UPDATE concerns SET admin_response = ?, status = ?, resolved_at = ? WHERE id = ?",
        (response_data.admin_response, response_data.status, resolved_at, concern_id)
    )
    await db.commit()
    await db.close()
    
    return {"message": "Response submitted successfully"}

@api_router.delete("/concerns/{concern_id}")
async def delete_concern(concern_id: int, current_user: dict = Depends(get_current_user)):
    db = await get_db()
    
    # Check if concern belongs to the user
    cursor = await db.execute("SELECT user_id, admin_response FROM concerns WHERE id = ?", (concern_id,))
    concern = await cursor.fetchone()
    
    if not concern:
        await db.close()
        raise HTTPException(status_code=404, detail="Concern not found")
    
    if concern['user_id'] != current_user['id'] and current_user['role'] != 'admin':
        await db.close()
        raise HTTPException(status_code=403, detail="Not authorized to delete this concern")
    
    if concern['admin_response']:
        await db.close()
        raise HTTPException(status_code=400, detail="Cannot withdraw concern that has an admin response")
    
    await db.execute("DELETE FROM concerns WHERE id = ?", (concern_id,))
    await db.commit()
    await db.close()
    
    return {"message": "Concern withdrawn successfully"}

# FAQ
@api_router.get("/faq")
async def get_faq():
    db = await get_db()
    cursor = await db.execute("SELECT * FROM faq_messages ORDER BY order_index")
    faqs = await cursor.fetchall()
    await db.close()
    return [dict(faq) for faq in faqs]


# Vehicles
@api_router.post("/vehicles")
async def register_vehicle(vehicle_data: VehicleCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'employee':
        raise HTTPException(status_code=403, detail="Only employees can register vehicles")
    
    db = await get_db()
    await db.execute(
        "INSERT INTO vehicles (user_id, vehicle_type, vehicle_number, make, model, color, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (current_user['id'], vehicle_data.vehicle_type, vehicle_data.vehicle_number, vehicle_data.make, vehicle_data.model, vehicle_data.color, "pending")
    )
    await db.commit()
    await db.close()
    
    return {"message": "Vehicle registration submitted successfully"}

@api_router.get("/vehicles/my-vehicles")
async def get_my_vehicles(current_user: dict = Depends(get_current_user)):
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM vehicles WHERE user_id = ? ORDER BY created_at DESC",
        (current_user['id'],)
    )
    vehicles = await cursor.fetchall()
    await db.close()
    return [dict(vehicle) for vehicle in vehicles]

@api_router.get("/vehicles/all")
async def get_all_vehicles(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    cursor = await db.execute(
        """
        SELECT v.*, u.name, u.email, u.employee_id, u.department
        FROM vehicles v
        JOIN users u ON v.user_id = u.id
        ORDER BY v.created_at DESC
        """
    )
    vehicles = await cursor.fetchall()
    await db.close()
    return [dict(vehicle) for vehicle in vehicles]

@api_router.patch("/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: int, vehicle_data: VehicleUpdate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    approved_at = datetime.now().isoformat() if vehicle_data.status == 'approved' else None
    await db.execute(
        "UPDATE vehicles SET status = ?, admin_notes = ?, approved_at = ? WHERE id = ?",
        (vehicle_data.status, vehicle_data.admin_notes, approved_at, vehicle_id)
    )
    await db.commit()
    await db.close()
    
    return {"message": "Vehicle status updated successfully"}

@api_router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: int, current_user: dict = Depends(get_current_user)):
    db = await get_db()
    
    cursor = await db.execute("SELECT user_id FROM vehicles WHERE id = ?", (vehicle_id,))
    vehicle = await cursor.fetchone()
    
    if not vehicle:
        await db.close()
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    if vehicle['user_id'] != current_user['id'] and current_user['role'] != 'admin':
        await db.close()
        raise HTTPException(status_code=403, detail="Not authorized to delete this vehicle")
    
    await db.execute("DELETE FROM vehicles WHERE id = ?", (vehicle_id,))
    await db.commit()
    await db.close()
    
    return {"message": "Vehicle deleted successfully"}

# Statistics
@api_router.get("/statistics")
async def get_statistics(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = await get_db()
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM parking_slots")
    total_slots = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM parking_slots WHERE status = 'available'")
    available_slots = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM parking_slots WHERE status = 'occupied'")
    occupied_slots = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM parking_slots WHERE status = 'maintenance'")
    maintenance_slots = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'pending'")
    pending_requests = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'approved' AND booking_date = date('now')")
    today_bookings = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'approved' AND used = 0 AND booking_date < date('now')")
    no_show = (await cursor.fetchone())['count']
    
    cursor = await db.execute("SELECT COUNT(*) as count FROM concerns WHERE status = 'open'")
    open_concerns = (await cursor.fetchone())['count']
    
    await db.close()
    
    return {
        "total_slots": total_slots,
        "available_slots": available_slots,
        "occupied_slots": occupied_slots,
        "maintenance_slots": maintenance_slots,
        "pending_requests": pending_requests,
        "today_bookings": today_bookings,
        "no_show_count": no_show,
        "open_concerns": open_concerns
    }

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

@app.on_event("startup")
async def startup_event():
    await init_db()
    logger.info("Database initialized")
