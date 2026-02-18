import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Calendar, User, MapPin, Check, X, Edit2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [editingBooking, setEditingBooking] = useState(null);
  const [editForm, setEditForm] = useState({ status: '', slot_id: null, admin_notes: '' });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/bookings/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async (bookingDate) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${BACKEND_URL}/api/slots/available?booking_date=${bookingDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAvailableSlots(response.data);
    } catch (error) {
      console.error('Error fetching available slots:', error);
    }
  };

  const handleEdit = (booking) => {
    setEditingBooking(booking.id);
    setEditForm({
      status: booking.status,
      slot_id: booking.slot_id,
      admin_notes: booking.admin_notes || '',
    });
    if (booking.status !== 'rejected') {
      fetchAvailableSlots(booking.booking_date);
    }
  };

  const handleUpdate = async (bookingId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${BACKEND_URL}/api/bookings/${bookingId}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Booking updated successfully');
      setEditingBooking(null);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update booking');
    }
  };

  const toggleUsed = async (bookingId, currentUsed) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${BACKEND_URL}/api/bookings/${bookingId}/mark-used?used=${!currentUsed}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Booking usage updated');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to update usage');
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
    <div data-testid="manage-bookings-page" className="fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Bookings</h1>
        <p className="text-gray-600">Review and approve parking requests</p>
      </div>

      <div className="filter-tabs">
        {['pending', 'approved', 'rejected', 'all'].map((status) => (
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
                className="bg-white rounded-xl p-6 border-2 border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{booking.name}</h3>
                        <p className="text-sm text-gray-600">
                          {booking.employee_id} | {booking.department || 'N/A'} | {booking.phone || 'No phone'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(booking.booking_date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>{booking.shift_time}</span>
                        {booking.overtime_hours > 0 && (
                          <span style={{ color: 'var(--primary-maroon)', fontWeight: '600' }}>+{booking.overtime_hours}h OT</span>
                        )}
                      </div>
                    </div>
                    {booking.slot_number && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {booking.slot_number} - {booking.location}, {booking.floor}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`status-badge status-${booking.status}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                    {booking.status === 'approved' && (
                      <button
                        data-testid={`toggle-used-${booking.id}`}
                        onClick={() => toggleUsed(booking.id, booking.used === 1)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                          booking.used === 1
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {booking.used === 1 ? '✓ Used' : 'Mark Used'}
                      </button>
                    )}
                  </div>
                </div>

                {editingBooking === booking.id ? (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="form-label">Status</label>
                        <select
                          data-testid={`status-select-${booking.id}`}
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="form-input"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                      {editForm.status === 'approved' && (
                        <div>
                          <label className="form-label">
                            Assign Slot
                          </label>
                          <select
                            data-testid={`slot-select-${booking.id}`}
                            value={editForm.slot_id || ''}
                            onChange={(e) => setEditForm({ ...editForm, slot_id: parseInt(e.target.value) })}
                            className="form-input"
                            required
                          >
                            <option value="">Select a slot</option>
                            {availableSlots.map((slot) => (
                              <option key={slot.id} value={slot.id}>
                                {slot.slot_number} - {slot.location}
                              </option>
                            ))}
                            {booking.slot_id && (
                              <option value={booking.slot_id}>
                                {booking.slot_number} (Current)
                              </option>
                            )}
                          </select>
                        </div>
                      )}
                    </div>
                    <div className="mb-4">
                      <label className="form-label">Admin Notes</label>
                      <textarea
                        data-testid={`admin-notes-${booking.id}`}
                        value={editForm.admin_notes}
                        onChange={(e) => setEditForm({ ...editForm, admin_notes: e.target.value })}
                        className="form-input"
                        rows="3"
                        placeholder="Add notes for the employee..."
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        data-testid={`save-booking-${booking.id}`}
                        onClick={() => handleUpdate(booking.id)}
                        className="btn btn-primary"
                      >
                        <Check className="w-4 h-4" />
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingBooking(null)}
                        className="btn btn-secondary"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      {booking.admin_notes && (
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Notes:</span> {booking.admin_notes}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Requested: {new Date(booking.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      data-testid={`edit-booking-${booking.id}`}
                      onClick={() => handleEdit(booking)}
                      className="btn-text flex items-center gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBookings;
