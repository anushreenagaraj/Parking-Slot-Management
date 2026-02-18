import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, MapPin } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MyBookings = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div data-testid="my-bookings-page" className="fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">View and track your parking bookings</p>
      </div>

      <div className="filter-tabs">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            data-testid={`filter-${status}`}
            onClick={() => setFilter(status)}
            className={`filter-tab ${filter === status ? 'active' : ''}`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <div className="glass-effect rounded-xl p-6">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No bookings found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                data-testid={`booking-${booking.id}`}
                className="card-hover bg-white rounded-xl p-6 border border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                      <h3 className="font-bold text-lg text-gray-900">
                        {new Date(booking.booking_date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600 mb-2">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{booking.shift_time}</span>
                      {booking.overtime_hours > 0 && (
                        <span className="text-sm font-semibold" style={{ color: 'var(--primary-maroon)' }}>
                          + {booking.overtime_hours}h overtime
                        </span>
                      )}
                    </div>
                    {booking.slot_number && (
                      <div className="flex items-center gap-3 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">
                          {booking.slot_number} - {booking.location}, {booking.floor}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className={`status-badge status-${booking.status}`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>

                {booking.admin_notes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Admin Notes:</p>
                    <p className="text-sm text-gray-600">{booking.admin_notes}</p>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                  <span>Requested: {new Date(booking.created_at).toLocaleString()}</span>
                  {booking.used === 1 && <span className="text-green-600 font-semibold">✓ Used</span>}
                  {booking.used === 0 && booking.status === 'approved' && new Date(booking.booking_date) < new Date() && (
                    <span className="text-red-600 font-semibold">No Show</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
