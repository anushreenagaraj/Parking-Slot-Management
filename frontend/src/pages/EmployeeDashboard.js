import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MessageSquare,
  ParkingSquare,
  User,
  LogOut,
  ChevronDown,
  Home,
  Car,
  HelpCircle,
} from 'lucide-react';
import MyBookings from '../components/MyBookings';
import BookParking from '../components/BookParking';
import MyConcerns from '../components/MyConcerns';
import EmployeeHome from '../components/EmployeeHome';
import EmployeeProfile from '../components/EmployeeProfile';
import HelpPage from '../components/HelpPage';
import MyVehicles from '../components/MyVehicles';

const EmployeeDashboard = ({ user, onLogout, onUserUpdate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: Car, label: 'My Vehicles', path: '/vehicles' },
    { icon: Calendar, label: 'Book Parking', path: '/book' },
    { icon: Clock, label: 'My Bookings', path: '/bookings' },
    { icon: MessageSquare, label: 'My Concerns', path: '/concerns' },
    { icon: HelpCircle, label: 'FAQ', path: '/help' },
  ];

  return (
    <div>
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">
              <ParkingSquare className="w-6 h-6 text-white" />
            </div>
            <div className="logo-text">
              <h1>Parking Management</h1>
              <p>Employee Portal</p>
            </div>
          </div>

          <nav className="nav-menu">
            {menuItems.map((item) => (
              <button
                key={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                onClick={() => navigate(item.path)}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="user-section">
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="user-info" 
                style={{ cursor: 'pointer' }}
                data-testid="user-profile-button"
              >
                <div className="user-avatar">
                  <User className="w-5 h-5" />
                </div>
                <div className="user-details">
                  <h4>{user.name}</h4>
                  <p>{user.employee_id}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setShowProfileMenu(false);
                    }}
                    className="profile-dropdown-item"
                    data-testid="profile-menu-item"
                  >
                    <User className="w-4 h-4" style={{ color: 'var(--primary-maroon)' }} />
                    <span className="text-sm font-semibold text-gray-700">My Profile</span>
                  </button>
                  <div className="profile-dropdown-divider"></div>
                  <button
                    onClick={() => {
                      onLogout();
                      setShowProfileMenu(false);
                    }}
                    className="profile-dropdown-item"
                    data-testid="logout-menu-item"
                  >
                    <LogOut className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-semibold text-red-600">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        <Routes>
          <Route path="/" element={<EmployeeHome user={user} />} />
          <Route path="/vehicles" element={<MyVehicles user={user} />} />
          <Route path="/book" element={<BookParking user={user} />} />
          <Route path="/bookings" element={<MyBookings user={user} />} />
          <Route path="/concerns" element={<MyConcerns user={user} />} />
          <Route path="/profile" element={<EmployeeProfile user={user} onUserUpdate={onUserUpdate} />} />
          <Route path="/help" element={<HelpPage />} />
        </Routes>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
