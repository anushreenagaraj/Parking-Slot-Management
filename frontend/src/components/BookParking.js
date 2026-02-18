import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Calendar, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const BookParking = () => {
  const [formData, setFormData] = useState({
    booking_date: '',
    time_in: '12:00',
    time_out: '21:00',
    overtime_hours: 0,
  });
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetchBookingHistory();
  }, []);

  const fetchBookingHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching booking history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.time_out <= formData.time_in) {
      toast.error('Time-Out must be later than Time-in');
      return;
    }
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const shiftTime = `${formData.time_in} - ${formData.time_out}`;
      await axios.post(`${BACKEND_URL}/api/bookings`, {
        booking_date: formData.booking_date,
        shift_time: shiftTime,
        overtime_hours: formData.overtime_hours,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success('Booking request submitted successfully!');
      setFormData({
        booking_date: '',
        time_in: '12:00',
        time_out: '21:00',
        overtime_hours: 0,
      });
      fetchBookingHistory();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit booking');
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div data-testid="book-parking-page" className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Book Parking Slot</h1>
        <p className="page-subtitle">Reserve your parking spot in advance</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Booking Form */}
        <div>
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Booking Date *</label>
                <div className="form-input-icon">
                  <Calendar className="icon w-5 h-5" />
                  <input
                    data-testid="booking-date-input"
                    type="date"
                    value={formData.booking_date}
                    onChange={(e) => setFormData({ ...formData, booking_date: e.target.value })}
                    min={minDateStr}
                    className="form-input"
                    required
                  />
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                  Book at least 1 day in advance
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Time-in *</label>
                <div className="form-input-icon">
                  <Clock className="icon w-5 h-5" />
                  <input
                    data-testid="time-in-input"
                    type="time"
                    value={formData.time_in}
                    onChange={(e) => setFormData({ ...formData, time_in: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Time-Out *</label>
                <div className="form-input-icon">
                  <Clock className="icon w-5 h-5" />
                  <input
                    data-testid="time-out-input"
                    type="time"
                    value={formData.time_out}
                    onChange={(e) => setFormData({ ...formData, time_out: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Overtime Hours (Optional)</label>
                <input
                  data-testid="overtime-hours-input"
                  type="number"
                  min="0"
                  max="4"
                  value={formData.overtime_hours}
                  onChange={(e) => setFormData({ ...formData, overtime_hours: parseInt(e.target.value) })}
                  className="form-input"
                  placeholder="0"
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                  Add extra hours if working overtime (0-4 hours)
                </p>
              </div>

              <div style={{ padding: '1rem', background: 'var(--maroon-50)', borderRadius: '8px', border: '1px solid var(--maroon-200)', marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.75rem' }}>
                  Booking Summary
                </p>
                <div style={{ fontSize: '0.875rem', color: 'var(--primary-dark)' }}>
                  <p style={{ marginBottom: '0.25rem' }}>Date: {formData.booking_date || 'Not selected'}</p>
                  <p style={{ marginBottom: '0.25rem' }}>Time-in: {formData.time_in}</p>
                  <p style={{ marginBottom: '0.25rem' }}>Time-Out: {formData.time_out}</p>
                  <p>Overtime: {formData.overtime_hours} hour(s)</p>
                </div>
              </div>

              <button
                data-testid="submit-booking-button"
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? 'Submitting...' : 'Submit Booking Request'}
              </button>
            </form>
          </div>

          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3 style={{ fontWeight: '700', fontSize: '1.125rem', marginBottom: '1rem' }}>Important Notes:</h3>
            <ul style={{ paddingLeft: '1.5rem', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
              <li style={{ marginBottom: '0.5rem' }}>Bookings must be made at least 1 day in advance</li>
              <li style={{ marginBottom: '0.5rem' }}>Admin will review and assign a parking slot to your request</li>
              <li style={{ marginBottom: '0.5rem' }}>You'll be notified once your request is approved or rejected</li>
              <li>If you can't use your booked slot, please raise a concern immediately</li>
            </ul>
          </div>
        </div>

        {/* Booking History */}
        <div className="card" style={{ position: 'sticky', top: '6rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>Booking History</h2>
          {loadingHistory ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="spinner" style={{ margin: '0 auto' }}></div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <Calendar className="empty-state-icon" />
              <p className="empty-state-text">No bookings yet</p>
            </div>
          ) : (
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    style={{
                      padding: '1rem',
                      background: 'var(--gray-50)',
                      borderRadius: '8px',
                      border: '1px solid var(--gray-200)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                      <div>
                        <p style={{ fontWeight: '700', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                          {new Date(booking.booking_date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>{booking.shift_time}</p>
                      </div>
                      <span className={`badge badge-${booking.status}`} style={{ fontSize: '0.65rem', padding: '0.25rem 0.5rem' }}>
                        {booking.status}
                      </span>
                    </div>
                    {booking.slot_number && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                        Slot: {booking.slot_number}
                      </p>
                    )}
                    {booking.overtime_hours > 0 && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--primary-maroon)', marginTop: '0.25rem', fontWeight: '600' }}>
                        +{booking.overtime_hours}h OT
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookParking;
