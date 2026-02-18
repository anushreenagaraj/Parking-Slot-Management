# Parking Slot Management System

A professional, enterprise-grade web application for managing company parking slots with employee bookings, admin approvals, and concern tracking.

---

## 🎯 Project Overview

This full-stack parking management system enables companies to efficiently manage their parking infrastructure. Employees can book parking slots in advance with specific shift timings and overtime requirements, while administrators have complete control over slot allocation, booking approvals, and employee concerns.

---

## ✨ Key Features

### For Employees:
- **Book Parking Slots** - Reserve parking spots 1 day in advance
- **Shift-Based Booking** - Choose from three shift timings:
  - 12:00 PM - 9:00 PM
  - 1:00 PM - 10:00 PM
  - 2:00 PM - 11:00 PM
- **Overtime Support** - Add 1-4 hours of overtime to your shift
- **Booking History** - View all past and upcoming bookings
- **Raise Concerns** - Report issues or request changes
- **Help Center** - Access FAQ and instructions
- **Real-time Dashboard** - Track booking status and statistics

### For Administrators:
- **Approve/Reject Requests** - Full control over parking allocations
- **Slot Management** - Manage 100+ parking slots across multiple floors
- **Assign Slots** - Allocate specific parking spots to approved bookings
- **Track Usage** - Monitor no-shows and actual usage
- **Respond to Concerns** - Address employee queries and issues
- **Analytics Dashboard** - View comprehensive parking statistics
- **Multi-Status Management** - Handle available, occupied, and maintenance slots

---

## 🛠️ Technology Stack

### Backend
- **Framework**: FastAPI (Python)
  - High-performance async API framework
  - Automatic API documentation (Swagger/OpenAPI)
  - Type hints and validation with Pydantic
- **Database**: SQLite with aiosqlite
  - Lightweight, serverless SQL database
  - Async database operations for better performance
  - Zero configuration required
- **Authentication**: JWT (JSON Web Tokens)
  - Secure token-based authentication
  - bcrypt password hashing
  - Role-based access control (Admin/Employee)
- **Key Libraries**:
  - `bcrypt` - Secure password hashing
  - `python-jose` - JWT token management
  - `passlib` - Password utilities
  - `python-dotenv` - Environment configuration

### Frontend
- **Framework**: React 19
  - Modern component-based UI library
  - Hooks for state management
  - React Router for navigation
- **Styling**: Custom CSS with CSS Variables
  - Professional maroon and white color scheme
  - Responsive design for all screen sizes
  - Modern minimal aesthetics
- **UI Components**: Radix UI + shadcn/ui
  - Accessible, unstyled components
  - Pre-built form controls, dialogs, dropdowns
  - Lucide React icons
- **HTTP Client**: Axios
  - Promise-based HTTP requests
  - Request/response interceptors
- **Notifications**: Sonner
  - Beautiful toast notifications
  - Success, error, and info messages
- **Key Libraries**:
  - `react-router-dom` - Client-side routing
  - `date-fns` - Date formatting and manipulation
  - `lucide-react` - Modern icon library

### Development Tools
- **Process Manager**: Supervisor
  - Auto-restart on file changes
  - Hot reload for frontend and backend
- **Package Managers**:
  - `pip` (Python) - Backend dependencies
  - `yarn` (Node.js) - Frontend dependencies
- **Environment**: Kubernetes containerized deployment

---

## 📊 Database Schema

### Tables

#### 1. **users**
Stores user accounts (both admin and employees)
```sql
- id: INTEGER PRIMARY KEY
- email: TEXT UNIQUE (user login email)
- password: TEXT (bcrypt hashed)
- role: TEXT (admin/employee)
- name: TEXT (full name)
- employee_id: TEXT UNIQUE (company employee ID)
- phone: TEXT
- department: TEXT
- created_at: TIMESTAMP
```

#### 2. **parking_slots**
Manages parking slot inventory
```sql
- id: INTEGER PRIMARY KEY
- slot_number: TEXT UNIQUE (e.g., A001, B042)
- location: TEXT (Zone A, Zone B, etc.)
- floor: TEXT (Ground Floor, Level 1-3)
- status: TEXT (available/occupied/maintenance)
- created_at: TIMESTAMP
```

#### 3. **bookings**
Tracks all parking booking requests
```sql
- id: INTEGER PRIMARY KEY
- user_id: INTEGER (FK to users)
- slot_id: INTEGER (FK to parking_slots)
- booking_date: DATE
- shift_time: TEXT (shift timing)
- overtime_hours: INTEGER (0-4)
- status: TEXT (pending/approved/rejected)
- used: BOOLEAN (whether employee used the slot)
- admin_notes: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 4. **concerns**
Employee queries and concerns
```sql
- id: INTEGER PRIMARY KEY
- user_id: INTEGER (FK to users)
- booking_id: INTEGER (optional FK to bookings)
- subject: TEXT
- message: TEXT
- status: TEXT (open/resolved)
- admin_response: TEXT
- created_at: TIMESTAMP
- resolved_at: TIMESTAMP
```

#### 5. **faq_messages**
Help and instruction messages
```sql
- id: INTEGER PRIMARY KEY
- category: TEXT (Booking, Shifts, Overtime, etc.)
- question: TEXT
- answer: TEXT
- order_index: INTEGER
- created_at: TIMESTAMP
```

---

## 🔑 Default Credentials

### Admin Account
- **Email**: admin@company.com
- **Password**: admin123
- **Capabilities**: Full system control

### Employee Test Accounts
- **Email**: employee1@company.com to employee50@company.com
- **Password**: password1 to password50
- **Example**: employee1@company.com / password1

---

## 🚀 How It Works

### Employee Workflow:

1. **Registration/Login**
   - Employee registers with company email and employee ID
   - Logs in to access the employee portal

2. **Book Parking**
   - Navigate to "Book Parking" page
   - Select booking date (must be at least 1 day in advance)
   - Choose shift timing from available options
   - Optionally add overtime hours (1-4 hours)
   - Submit booking request

3. **Request Processing**
   - Booking enters "Pending" status
   - Admin receives notification of new request
   - Employee can track status in "My Bookings"

4. **Post-Approval**
   - Once approved, employee receives assigned slot details
   - Slot information includes: slot number, location, floor
   - Employee uses the slot on the booked date

5. **Concerns**
   - If issues arise (slot occupied, can't attend, etc.)
   - Employee raises a concern with details
   - Admin reviews and responds to the concern

### Admin Workflow:

1. **Dashboard Monitoring**
   - View real-time statistics (total slots, availability, pending requests)
   - Track today's bookings and no-shows
   - Monitor open concerns

2. **Process Booking Requests**
   - Review pending booking requests
   - Check available slots for the requested date
   - Approve request and assign specific parking slot
   - Add admin notes if needed
   - Reject with reason if slots unavailable

3. **Slot Management**
   - View all 100 parking slots
   - Update slot status (available/occupied/maintenance)
   - Organize by floors and zones

4. **Handle Concerns**
   - Review employee concerns
   - Provide detailed responses
   - Mark as resolved or keep open for follow-up

5. **Track Usage**
   - Monitor which bookings were actually used
   - Identify no-shows
   - Mark attendance for approved bookings

---

## 📱 Application Pages

### Employee Portal:
1. **Home Dashboard** - Overview of bookings and statistics
2. **Book Parking** - Create new parking reservation
3. **My Bookings** - View all booking history
4. **My Concerns** - Raise and track issues
5. **Help** - FAQ and instructions

### Admin Portal:
1. **Dashboard** - System statistics and quick actions
2. **Manage Bookings** - Approve/reject requests, assign slots
3. **Manage Slots** - Update parking slot status
4. **Concerns** - Respond to employee queries
5. **Help** - System instructions

---

## 🎨 Design System

### Color Palette:
- **Primary Maroon**: #85181B (RGB: 133, 24, 27) - buttons, headers, active states
- **Dark Maroon**: #5D0E25 (hover states, emphasis)
- **Light Maroon**: #A91D3A (accents)
- **White**: #FFFFFF (backgrounds, text on dark)
- **Gray Scale**: #F9FAFB to #111827 (backgrounds, text, borders)

### Typography:
- **Font Family**: Inter (sans-serif)
- **Heading Weights**: 700-800 (bold)
- **Body Weight**: 400-600 (regular to semibold)

### Design Principles:
- **Minimal & Professional** - Clean layouts with ample whitespace
- **Consistent Spacing** - 8px grid system
- **Clear Hierarchy** - Distinct visual levels
- **Accessible Colors** - High contrast ratios
- **Responsive Design** - Mobile-first approach

---

## 🔐 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Authentication**: Secure token-based auth with expiration
3. **Role-Based Access Control**: Admin vs Employee permissions
4. **Input Validation**: Pydantic models validate all inputs
5. **SQL Injection Prevention**: Parameterized queries
6. **CORS Protection**: Configured allowed origins

---

## 📊 Sample Data

The system is pre-populated with:
- **1 Admin Account**: Full system access
- **50 Employee Accounts**: For testing and demonstration
- **100 Parking Slots**: Distributed across 4 floors and 4 zones
- **30 Sample Bookings**: Mix of pending, approved, and rejected
- **10 Sample Concerns**: Open and resolved issues
- **10 FAQ Entries**: Comprehensive help content

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Employee registration
- `GET /api/auth/me` - Get current user

### Parking Slots
- `GET /api/slots` - List all slots
- `GET /api/slots/available` - Available slots for date
- `PATCH /api/slots/{id}` - Update slot status (admin)

### Bookings
- `POST /api/bookings` - Create booking (employee)
- `GET /api/bookings/my-bookings` - User's bookings
- `GET /api/bookings/all` - All bookings (admin)
- `PATCH /api/bookings/{id}` - Update booking (admin)
- `PATCH /api/bookings/{id}/mark-used` - Mark as used (admin)

### Concerns
- `POST /api/concerns` - Create concern
- `GET /api/concerns/my-concerns` - User's concerns
- `GET /api/concerns/all` - All concerns (admin)
- `PATCH /api/concerns/{id}` - Respond to concern (admin)

### Help
- `GET /api/faq` - List FAQ entries

### Statistics
- `GET /api/statistics` - System statistics (admin)

---

## 🚦 Running the Application

### Backend
The backend runs on `http://0.0.0.0:8001` and is managed by Supervisor with hot-reload enabled.

**Check Backend Status:**
```bash
sudo supervisorctl status backend
```

**View Backend Logs:**
```bash
tail -f /var/log/supervisor/backend.err.log
```

### Frontend
The frontend runs on `http://localhost:3000` and is also managed by Supervisor.

**Check Frontend Status:**
```bash
sudo supervisorctl status frontend
```

**View Frontend Logs:**
```bash
tail -f /var/log/supervisor/frontend.out.log
```

### Database
SQLite database is located at `/app/backend/parking_system.db`

---

## 🧪 Testing the Application

### Test Login:
```bash
curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"admin123"}'
```

### Test Booking Creation:
```bash
TOKEN="<your-jwt-token>"
curl -X POST http://localhost:8001/api/bookings \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"booking_date":"2026-02-15","shift_time":"12:00 PM - 9:00 PM","overtime_hours":2}'
```

---

## 📈 Future Enhancements

1. **Email Notifications** - Notify employees of booking status changes
2. **Calendar Integration** - Sync with Google Calendar
3. **Mobile App** - Native iOS/Android applications
4. **QR Code Access** - QR codes for slot verification
5. **Analytics Dashboard** - Advanced usage insights
6. **Automated Reports** - Weekly/monthly parking reports
7. **Multi-Company Support** - Support multiple organizations
8. **Payment Integration** - Paid premium parking spots

---

## 👨‍💻 Development Notes

### Code Quality:
- **Backend**: Type hints, async/await, Pydantic validation
- **Frontend**: Functional components, hooks, prop validation
- **Naming**: Clear, descriptive variable and function names
- **Comments**: Inline documentation where needed

### Performance:
- **Backend**: Async database operations for concurrent requests
- **Frontend**: React lazy loading, memo optimization
- **Database**: Indexed primary keys and foreign keys

### Maintainability:
- **Modular Structure**: Separate files for routes, models, components
- **Consistent Patterns**: Similar structure across all modules
- **Environment Variables**: All config in .env files
- **Error Handling**: Try-catch blocks, proper HTTP status codes

---

## 🎓 What You've Built

This is a **production-ready enterprise application** with:

✅ **Complete Authentication System** with JWT and bcrypt  
✅ **Role-Based Access Control** for Admin and Employee  
✅ **RESTful API** with 15+ endpoints  
✅ **Relational Database** with 5 normalized tables  
✅ **100+ Pre-populated Records** for testing  
✅ **Responsive Web Interface** with modern design  
✅ **Real-time Status Updates** and notifications  
✅ **Comprehensive Error Handling** and validation  
✅ **Professional UI/UX** with maroon and white theme  
✅ **Advanced Features** like overtime, concerns, FAQ  

---

## 📞 Support

For issues or questions:
1. Check the **Help** page in the application
2. Review the **FAQ** section
3. Raise a **Concern** through the employee portal
4. Contact system administrator

---

## 📄 License

Internal company use only. All rights reserved.

---

**Built with ❤️ using FastAPI, React, and SQLite**
