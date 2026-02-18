import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Car, User, Check, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ManageVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [editForm, setEditForm] = useState({ status: '', admin_notes: '' });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/vehicles/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle.id);
    setEditForm({
      status: vehicle.status,
      admin_notes: vehicle.admin_notes || '',
    });
  };

  const handleUpdate = async (vehicleId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${BACKEND_URL}/api/vehicles/${vehicleId}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Vehicle status updated successfully');
      setEditingVehicle(null);
      fetchVehicles();
    } catch (error) {
      toast.error('Failed to update vehicle status');
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    if (filter === 'all') return true;
    return vehicle.status === filter;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div data-testid="manage-vehicles-page" className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Vehicle Management</h1>
        <p className="page-subtitle">Approve or reject employee vehicle registrations</p>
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

      <div className="card">
        {filteredVehicles.length === 0 ? (
          <div className="empty-state">
            <Car className="empty-state-icon" />
            <p className="empty-state-text">No vehicle registrations found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                data-testid={`vehicle-${vehicle.id}`}
                className="bg-white rounded-xl p-6 border-2 border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{vehicle.name}</h3>
                        <p className="text-sm text-gray-600">
                          {vehicle.employee_id} • {vehicle.department}
                        </p>
                        <p className="text-sm text-gray-500">{vehicle.email}</p>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-start gap-3 mb-3">
                        <Car className="w-6 h-6" style={{ color: 'var(--primary-maroon)' }} />
                        <div>
                          <p className="font-bold text-xl text-gray-900">{vehicle.vehicle_number}</p>
                          <p className="text-gray-600 mt-1">
                            <span className="font-semibold">Type:</span> {vehicle.vehicle_type}
                          </p>
                          {vehicle.make && (
                            <p className="text-gray-600 text-sm">
                              <span className="font-semibold">Make & Model:</span> {vehicle.make} {vehicle.model}
                            </p>
                          )}
                          {vehicle.color && (
                            <p className="text-gray-600 text-sm">
                              <span className="font-semibold">Color:</span> {vehicle.color}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <span className={`badge badge-${vehicle.status}`}>
                    {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
                  </span>
                </div>

                {editingVehicle === vehicle.id ? (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="form-label">Status</label>
                        <select
                          data-testid={`status-select-${vehicle.id}`}
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="form-input"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="form-label">Admin Notes</label>
                      <textarea
                        data-testid={`admin-notes-${vehicle.id}`}
                        value={editForm.admin_notes}
                        onChange={(e) => setEditForm({ ...editForm, admin_notes: e.target.value })}
                        className="form-input"
                        rows="3"
                        placeholder="Add notes about approval/rejection..."
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        data-testid={`save-vehicle-${vehicle.id}`}
                        onClick={() => handleUpdate(vehicle.id)}
                        className="btn btn-primary"
                      >
                        <Check className="w-4 h-4" />
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingVehicle(null)}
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
                      {vehicle.admin_notes && (
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Notes:</span> {vehicle.admin_notes}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Registered: {new Date(vehicle.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      data-testid={`edit-vehicle-${vehicle.id}`}
                      onClick={() => handleEdit(vehicle)}
                      className="btn-text flex items-center gap-2"
                    >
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

export default ManageVehicles;
