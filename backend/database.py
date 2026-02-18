import aiosqlite
import os
from pathlib import Path
import bcrypt
import random
from datetime import datetime, timedelta

DATABASE_PATH = Path(__file__).parent / "parking_system.db"

async def get_db():
    db = await aiosqlite.connect(DATABASE_PATH)
    db.row_factory = aiosqlite.Row
    return db

async def init_db():
    db = await get_db()
    
    # Create tables
    await db.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            name TEXT NOT NULL,
            employee_id TEXT UNIQUE NOT NULL,
            phone TEXT,
            department TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    await db.execute("""
        CREATE TABLE IF NOT EXISTS parking_slots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slot_number TEXT UNIQUE NOT NULL,
            location TEXT NOT NULL,
            floor TEXT NOT NULL,
            status TEXT DEFAULT 'available',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    await db.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            slot_id INTEGER,
            booking_date DATE NOT NULL,
            shift_time TEXT NOT NULL,
            overtime_hours INTEGER DEFAULT 0,
            status TEXT DEFAULT 'pending',
            used BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            admin_notes TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (slot_id) REFERENCES parking_slots(id)
        )
    """)
    
    await db.execute("""
        CREATE TABLE IF NOT EXISTS concerns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            booking_id INTEGER,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'open',
            admin_response TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            resolved_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (booking_id) REFERENCES bookings(id)
        )
    """)
    
    await db.execute("""
        CREATE TABLE IF NOT EXISTS faq_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            order_index INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    await db.execute("""
        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            vehicle_type TEXT NOT NULL,
            vehicle_number TEXT NOT NULL,
            make TEXT,
            model TEXT,
            color TEXT,
            status TEXT DEFAULT 'pending',
            admin_notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            approved_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    
    await db.commit()
    
    # Check if admin exists
    cursor = await db.execute("SELECT id FROM users WHERE email = ?", ("admin@company.com",))
    admin = await cursor.fetchone()
    
    if not admin:
        # Create admin user
        hashed_password = bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        await db.execute(
            "INSERT INTO users (email, password, role, name, employee_id, phone, department) VALUES (?, ?, ?, ?, ?, ?, ?)",
            ("admin@company.com", hashed_password, "admin", "System Admin", "ADMIN001", "+1234567890", "Administration")
        )
        await db.commit()
        
        # Generate 100 parking slots
        floors = ["Ground Floor", "Level 1", "Level 2", "Level 3"]
        zones = ["Zone A", "Zone B", "Zone C", "Zone D"]
        
        for i in range(1, 101):
            floor = floors[i % 4]
            zone = zones[i % 4]
            slot_number = f"{zone.split()[1]}{i:03d}"
            status = random.choice(["available"] * 70 + ["occupied"] * 20 + ["maintenance"] * 10)
            await db.execute(
                "INSERT INTO parking_slots (slot_number, location, floor, status) VALUES (?, ?, ?, ?)",
                (slot_number, zone, floor, status)
            )
        
        # Generate 50 employee users
        departments = ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations"]
        for i in range(1, 51):
            email = f"employee{i}@company.com"
            password = bcrypt.hashpw(f"password{i}".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            name = f"Employee {i}"
            emp_id = f"EMP{i:04d}"
            phone = f"+1{random.randint(2000000000, 9999999999)}"
            dept = random.choice(departments)
            await db.execute(
                "INSERT INTO users (email, password, role, name, employee_id, phone, department) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (email, password, "employee", name, emp_id, phone, dept)
            )
        
        # Generate 30 sample bookings
        shifts = ["12:00 PM - 9:00 PM", "1:00 PM - 10:00 PM", "2:00 PM - 11:00 PM"]
        statuses = ["approved", "pending", "rejected"]
        
        for i in range(30):
            user_id = random.randint(2, 51)
            slot_id = random.randint(1, 100) if random.random() > 0.3 else None
            booking_date = (datetime.now() + timedelta(days=random.randint(-10, 10))).date()
            shift = random.choice(shifts)
            overtime = random.choice([0, 0, 0, 1, 2, 3])
            status = random.choice(statuses)
            used = random.choice([0, 0, 1]) if status == "approved" else 0
            
            await db.execute(
                "INSERT INTO bookings (user_id, slot_id, booking_date, shift_time, overtime_hours, status, used) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (user_id, slot_id, booking_date, shift, overtime, status, used)
            )
        
        # Generate 10 sample concerns
        concern_subjects = [
            "Unable to use booked slot",
            "Slot was occupied",
            "Need to cancel booking",
            "Booking confirmation issue",
            "Change shift timing"
        ]
        
        for i in range(10):
            user_id = random.randint(2, 51)
            booking_id = random.randint(1, 30) if random.random() > 0.5 else None
            subject = random.choice(concern_subjects)
            message = f"This is a sample concern message regarding {subject.lower()}."
            status = random.choice(["open", "open", "resolved"])
            
            await db.execute(
                "INSERT INTO concerns (user_id, booking_id, subject, message, status) VALUES (?, ?, ?, ?, ?)",
                (user_id, booking_id, subject, message, status)
            )
        
        # Add FAQ messages
        faqs = [
            ("Booking", "How do I book a parking slot?", "To book a parking slot, go to 'Book Parking' page, select your desired date (minimum 1 day in advance), choose your shift timing (12-9pm, 1-10pm, or 2-11pm), and select overtime hours if needed. Submit your request and wait for admin approval."),
            ("Booking", "How far in advance can I book?", "You must book at least 1 day in advance. You can book up to 7 days in advance."),
            ("Booking", "Can I book for multiple days?", "Currently, you need to create separate bookings for each day."),
            ("Shifts", "What shift timings are available?", "We offer three shift timings: 12:00 PM - 9:00 PM, 1:00 PM - 10:00 PM, and 2:00 PM - 11:00 PM."),
            ("Overtime", "How do I add overtime hours?", "When booking, you can select additional overtime hours (1-4 hours) if you expect to work beyond your shift timing."),
            ("Cancellation", "What if I can't use my booked slot?", "If you cannot use your booked slot, please raise a concern immediately through the 'My Concerns' page to inform the admin."),
            ("Concerns", "How do I raise a concern?", "Go to 'My Concerns' page and click 'Raise New Concern'. Fill in the details and submit. Admin will respond to your concern."),
            ("Approval", "How long does approval take?", "Admin typically reviews and approves/rejects requests within a few hours during business hours."),
            ("Status", "How do I check my booking status?", "Go to 'My Bookings' page to view all your bookings and their current status (Pending, Approved, or Rejected)."),
            ("Contact", "How do I contact admin?", "You can raise a concern through the 'My Concerns' page, and admin will respond to your query.")
        ]
        
        for idx, (category, question, answer) in enumerate(faqs):
            await db.execute(
                "INSERT INTO faq_messages (category, question, answer, order_index) VALUES (?, ?, ?, ?)",
                (category, question, answer, idx)
            )
        
        await db.commit()
    
    await db.close()
