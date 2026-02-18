import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar,
  HelpCircle,
  Home,
  LogOut,
  MessageSquare,
  ParkingSquare,
  Settings,
  User,
  ChevronDown,
  Car,
} from 'lucide-react';
import AdminHome from '../components/AdminHome';
import ManageBookings from '../components/ManageBookings';
import ManageSlots from '../components/ManageSlots';
import ManageConcerns from '../components/ManageConcerns';
import HelpPage from '../components/HelpPage';
import AdminProfile from '../components/AdminProfile';
import ManageVehicles from '../components/ManageVehicles';

const AdminDashboard = ({ user, onLogout, onUserUpdate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: Car, label: 'Vehicles', path: '/vehicles' },
    { icon: Calendar, label: 'Bookings', path: '/bookings' },
    { icon: ParkingSquare, label: 'Assets', path: '/slots' },
    { icon: MessageSquare, label: 'Concerns', path: '/concerns' },
    { icon: HelpCircle, label: 'FAQ', path: '/help' },
  ];

  return (
    <div>
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div className="logo-text">
              <h1>Parking Management</h1>
              <p>Admin Control Panel</p>
            </div>
          </div>

          <nav className="nav-menu">
            {menuItems.map((item) => (
              <button
                key={item.path}
                data-testid={`nav-${item.label.toLowerCase()}`}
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
                data-testid="admin-profile-button"
              >
                <div className="user-avatar">
                  <User className="w-5 h-5" />
                </div>
                <div className="user-details">
                  <h4>{user.name}</h4>
                  <p>Administrator</p>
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
                    data-testid="admin-profile-menu-item"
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
                    data-testid="admin-logout-menu-item"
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
          <Route path="/" element={<AdminHome />} />
          <Route path="/vehicles" element={<ManageVehicles />} />
          <Route path="/bookings" element={<ManageBookings />} />
          <Route path="/slots" element={<ManageSlots />} />
          <Route path="/concerns" element={<ManageConcerns />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/profile" element={<AdminProfile user={user} onUserUpdate={onUserUpdate} />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminDashboard;
