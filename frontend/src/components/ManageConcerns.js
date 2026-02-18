import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { MessageSquare, Send, User } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ManageConcerns = () => {
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');
  const [respondingTo, setRespondingTo] = useState(null);
  const [response, setResponse] = useState({ admin_response: '', status: 'resolved' });

  useEffect(() => {
    fetchConcerns();
  }, []);

  const fetchConcerns = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${BACKEND_URL}/api/concerns/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConcerns(res.data);
    } catch (error) {
      console.error('Error fetching concerns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (concernId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${BACKEND_URL}/api/concerns/${concernId}`,
        response,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Response submitted successfully');
      setRespondingTo(null);
      setResponse({ admin_response: '', status: 'resolved' });
      fetchConcerns();
    } catch (error) {
      toast.error('Failed to submit response');
    }
  };

  const filteredConcerns = concerns.filter((concern) => {
    if (filter === 'all') return true;
    return concern.status === filter;
  });

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div data-testid="manage-concerns-page" className="fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Concerns</h1>
        <p className="text-gray-600">Respond to employee concerns and queries</p>
      </div>

      <div className="filter-tabs">
        {['open', 'resolved', 'all'].map((status) => (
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
        {filteredConcerns.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No concerns found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredConcerns.map((concern) => (
              <div
                key={concern.id}
                data-testid={`concern-${concern.id}`}
                className="bg-white rounded-xl p-6 border-2 border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{concern.name}</h3>
                        <p className="text-sm text-gray-600">
                          {concern.employee_id} • {concern.email}
                        </p>
                      </div>
                    </div>
                    <h4 className="font-bold text-gray-900 mt-3">{concern.subject}</h4>
                    <p className="text-gray-600 mt-2">{concern.message}</p>
                    {concern.booking_date && (
                      <p className="text-sm text-gray-500 mt-2">
                        Related to booking: {new Date(concern.booking_date).toLocaleDateString()} -{' '}
                        {concern.shift_time}
                      </p>
                    )}
                  </div>
                  <span className={`status-badge status-${concern.status}`}>
                    {concern.status.charAt(0).toUpperCase() + concern.status.slice(1)}
                  </span>
                </div>

                {concern.admin_response ? (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-semibold text-blue-900 mb-2">Your Response:</p>
                    <p className="text-sm text-blue-800">{concern.admin_response}</p>
                    {concern.resolved_at && (
                      <p className="text-xs text-blue-600 mt-2">
                        Resolved: {new Date(concern.resolved_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                ) : respondingTo === concern.id ? (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="mb-4">
                      <label className="form-label">
                        Your Response
                      </label>
                      <textarea
                        data-testid={`response-textarea-${concern.id}`}
                        value={response.admin_response}
                        onChange={(e) => setResponse({ ...response, admin_response: e.target.value })}
                        className="form-input"
                        rows="4"
                        placeholder="Type your response to the employee..."
                      />
                    </div>
                    <div className="mb-4">
                      <label className="form-label">Status</label>
                      <select
                        data-testid={`status-select-${concern.id}`}
                        value={response.status}
                        onChange={(e) => setResponse({ ...response, status: e.target.value })}
                        className="form-input"
                      >
                        <option value="open">Keep Open</option>
                        <option value="resolved">Mark as Resolved</option>
                      </select>
                    </div>
                    <div className="flex gap-3">
                      <button
                        data-testid={`submit-response-${concern.id}`}
                        onClick={() => handleRespond(concern.id)}
                        className="btn btn-primary"
                      >
                        <Send className="w-4 h-4" />
                        Submit Response
                      </button>
                      <button
                        onClick={() => setRespondingTo(null)}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      Submitted: {new Date(concern.created_at).toLocaleString()}
                    </p>
                    <button
                      data-testid={`respond-button-${concern.id}`}
                      onClick={() => {
                        setRespondingTo(concern.id);
                        setResponse({ admin_response: '', status: 'resolved' });
                      }}
                      className="btn-text flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Respond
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

export default ManageConcerns;
