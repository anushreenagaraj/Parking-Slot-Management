import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, AlertCircle, Car } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const EmployeeHome = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [bookingsRes, concernsRes, vehiclesRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/bookings/my-bookings`, config),
        axios.get(`${BACKEND_URL}/api/concerns/my-concerns`, config),
        axios.get(`${BACKEND_URL}/api/vehicles/my-vehicles`, config),
      ]);

      setBookings(bookingsRes.data);
      setConcerns(concernsRes.data);
      setVehicles(vehiclesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const upcomingBookings = bookings.filter(
    (b) => b.status === 'approved' && new Date(b.booking_date) >= new Date()
  );
  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const openConcerns = concerns.filter((c) => c.status === 'open');
  const approvedVehicles = vehicles.filter((v) => v.status === 'approved');

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div data-testid="employee-home" className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user.name}!</h1>
        <p className="page-subtitle">Here's your parking overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <Calendar className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{upcomingBookings.length}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Upcoming Bookings</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Confirmed slots ahead</p>
        </div>

        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <Clock className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{pendingBookings.length}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Pending Requests</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Awaiting admin approval</p>
        </div>

        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <AlertCircle className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{openConcerns.length}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Open Concerns</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Need resolution</p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Latest Activity */}
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Latest Activity</h2>
          {bookings.length === 0 ? (
            <div className="empty-state">
              <Calendar className="empty-state-icon" />
              <p className="empty-state-text">No activity yet. Book your first parking slot!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {bookings.slice(0, 5).map((booking) => (
                <div
                  key={booking.id}
                  style={{
                    padding: '1.25rem',
                    background: 'var(--gray-50)',
                    borderRadius: '8px',
                    border: '1px solid var(--gray-200)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <p style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.25rem' }}>
                      {new Date(booking.booking_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>{booking.shift_time}</p>
                    {booking.slot_number && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                        Slot: {booking.slot_number}
                      </p>
                    )}
                  </div>
                  <span className={`badge badge-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Vehicles Used */}
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Your Registered Vehicles</h2>
          {vehicles.length === 0 ? (
            <div className="empty-state">
              <Car className="empty-state-icon" />
              <p className="empty-state-text">No vehicles registered yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {vehicles.slice(0, 5).map((vehicle) => (
                <div
                  key={vehicle.id}
                  style={{
                    padding: '1.25rem',
                    background: 'var(--gray-50)',
                    borderRadius: '8px',
                    border: '1px solid var(--gray-200)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      borderRadius: '8px', 
                      background: 'linear-gradient(135deg, var(--primary-maroon), var(--primary-dark))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Car className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.25rem' }}>
                        {vehicle.vehicle_number}
                      </p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>{vehicle.vehicle_type}</p>
                      {vehicle.make && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                          {vehicle.make} {vehicle.model}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={`badge badge-${vehicle.status}`}>
                    {vehicle.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeHome;
