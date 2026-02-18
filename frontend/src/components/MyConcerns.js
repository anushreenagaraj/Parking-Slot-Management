import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { MessageSquare, Plus, X, Mail, Phone } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MyConcerns = ({ user }) => {
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    booking_id: null,
  });

  useEffect(() => {
    fetchConcerns();
  }, []);

  const fetchConcerns = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/concerns/my-concerns`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConcerns(response.data);
    } catch (error) {
      console.error('Error fetching concerns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${BACKEND_URL}/api/concerns`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Concern submitted successfully!');
      setFormData({ subject: '', message: '', booking_id: null });
      setShowForm(false);
      fetchConcerns();
    } catch (error) {
      toast.error('Failed to submit concern');
    }
  };

  const handleWithdraw = async (concernId) => {
    if (!window.confirm('Are you sure you want to withdraw this concern?')) {
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${BACKEND_URL}/api/concerns/${concernId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Concern withdrawn successfully');
      fetchConcerns();
    } catch (error) {
      toast.error('Failed to withdraw concern');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div data-testid="my-concerns-page" className="fade-in">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Concerns</h1>
          <p className="text-gray-600">Raise issues and track responses</p>
        </div>
        <button
          data-testid="raise-concern-button"
          onClick={() => setShowForm(!showForm)}
          className="btn-text flex items-center gap-2"
        >
          {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          {showForm ? 'Cancel' : 'Raise New Concern'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 fade-in">
          <h2 className="text-xl font-bold text-gray-900 mb-4">New Concern</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input
                data-testid="concern-subject-input"
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="form-input"
                placeholder="Brief description of your concern"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                data-testid="concern-message-input"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="form-input"
                rows="4"
                placeholder="Describe your concern in detail"
                required
              />
            </div>
            <button data-testid="submit-concern-button" type="submit" className="btn btn-primary">
              Submit Concern
            </button>
          </form>
        </div>
      )}

      <div className="glass-effect rounded-xl p-6">
        {concerns.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No concerns raised yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {concerns.map((concern) => (
              <div
                key={concern.id}
                data-testid={`concern-${concern.id}`}
                className="bg-white rounded-xl p-6 border border-gray-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-lg text-gray-900">{concern.subject}</h3>
                  <span className={`status-badge status-${concern.status}`}>
                    {concern.status.charAt(0).toUpperCase() + concern.status.slice(1)}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{concern.message}</p>
                {concern.booking_date && (
                  <p className="text-sm text-gray-500 mb-4">
                    Related to booking: {new Date(concern.booking_date).toLocaleDateString()} - {concern.shift_time}
                  </p>
                )}
                {concern.admin_response && (
                  <div className="mt-4 p-4 rounded-lg" style={{ background: 'var(--maroon-50)', border: '1px solid var(--maroon-200)' }}>
                    <p className="text-sm font-semibold mb-2" style={{ color: 'var(--primary-maroon)' }}>Admin Response:</p>
                    <p className="text-sm" style={{ color: 'var(--primary-dark)' }}>{concern.admin_response}</p>
                    {concern.resolved_at && (
                      <p className="text-xs mt-2" style={{ color: 'var(--primary-maroon)' }}>
                        Resolved: {new Date(concern.resolved_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between mt-3">
                  <p className="text-xs text-gray-500">
                    Submitted: {new Date(concern.created_at).toLocaleString()}
                  </p>
                  {concern.status === 'open' && !concern.admin_response && (
                    <button
                      onClick={() => handleWithdraw(concern.id)}
                      className="btn-danger flex items-center gap-2"
                      data-testid={`withdraw-concern-${concern.id}`}
                    >
                      <X className="w-4 h-4" />
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Contact Section */}
      <div className="card mt-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">Need Immediate Assistance?</h3>
        <p className="text-gray-600 mb-4">Contact the admin team directly for urgent issues</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--maroon-100)' }}>
              <Mail className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600">Email</p>
              <a href="mailto:admin@company.com" className="text-sm font-bold hover:underline" style={{ color: 'var(--primary-maroon)' }}>
                admin@company.com
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--maroon-100)' }}>
              <Phone className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600">Phone</p>
              <a href="tel:+1234567890" className="text-sm font-bold hover:underline" style={{ color: 'var(--primary-maroon)' }}>
                +1 (234) 567-890
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyConcerns;
