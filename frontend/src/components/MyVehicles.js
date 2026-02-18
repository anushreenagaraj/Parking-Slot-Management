import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Car, Plus, X, Trash2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MyVehicles = ({ user }) => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_type: 'Two Wheeler',
    vehicle_number: '',
    make: '',
    model: '',
    color: '',
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/vehicles/my-vehicles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${BACKEND_URL}/api/vehicles`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Vehicle registration submitted for approval!');
      setFormData({
        vehicle_type: 'Two Wheeler',
        vehicle_number: '',
        make: '',
        model: '',
        color: '',
      });
      setShowForm(false);
      fetchVehicles();
    } catch (error) {
      toast.error('Failed to register vehicle');
    }
  };

  const handleDelete = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${BACKEND_URL}/api/vehicles/${vehicleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Vehicle deleted successfully');
      fetchVehicles();
    } catch (error) {
      toast.error('Failed to delete vehicle');
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner"></div></div>;
  }

  return (
    <div data-testid="my-vehicles-page" className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <h1 className="page-title">My Vehicles</h1>
          <p className="page-subtitle">Register and manage your vehicles for parking</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-text flex items-center gap-2"
          data-testid="add-vehicle-button"
        >
          {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          {showForm ? 'Cancel' : 'Register Vehicle'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 fade-in">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Register New Vehicle</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid-2 mb-4">
              <div className="form-group">
                <label className="form-label">Vehicle Type *</label>
                <select
                  value={formData.vehicle_type}
                  onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                  className="form-input"
                  required
                  data-testid="vehicle-type-select"
                >
                  <option value="Two Wheeler">Two Wheeler (Bike/Scooter)</option>
                  <option value="Four Wheeler">Four Wheeler (Car/SUV)</option>
                  <option value="Van">Van</option>
                  <option value="Truck">Truck</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Vehicle Number *</label>
                <input
                  type="text"
                  value={formData.vehicle_number}
                  onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value.toUpperCase() })}
                  className="form-input"
                  placeholder="AB-12-CD-3456"
                  required
                  data-testid="vehicle-number-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Make (Optional)</label>
                <input
                  type="text"
                  value={formData.make}
                  onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                  className="form-input"
                  placeholder="Honda, Toyota, etc."
                  data-testid="vehicle-make-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Model (Optional)</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="form-input"
                  placeholder="Civic, Activa, etc."
                  data-testid="vehicle-model-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Color (Optional)</label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="form-input"
                  placeholder="Red, Blue, etc."
                  data-testid="vehicle-color-input"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" data-testid="submit-vehicle-button">
              Submit for Approval
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Registered Vehicles</h2>
        {vehicles.length === 0 ? (
          <div className="empty-state">
            <Car className="empty-state-icon" />
            <p className="empty-state-text">No vehicles registered yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="bg-white rounded-xl p-6 border-2 border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Car className="w-6 h-6" style={{ color: 'var(--primary-maroon)' }} />
                      <h3 className="font-bold text-xl text-gray-900">{vehicle.vehicle_number}</h3>
                    </div>
                    <p className="text-gray-600 mb-2">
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
                  <div className="flex items-center gap-3">
                    <span className={`badge badge-${vehicle.status}`}>
                      {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
                    </span>
                    {vehicle.status === 'pending' && (
                      <button
                        onClick={() => handleDelete(vehicle.id)}
                        className="btn-danger"
                        data-testid={`delete-vehicle-${vehicle.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {vehicle.admin_notes && (
                  <div className="mt-4 p-3 rounded-lg" style={{ background: 'var(--maroon-50)', border: '1px solid var(--maroon-200)' }}>
                    <p className="text-sm font-semibold" style={{ color: 'var(--primary-maroon)' }}>Admin Notes:</p>
                    <p className="text-sm" style={{ color: 'var(--primary-dark)' }}>{vehicle.admin_notes}</p>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-3">
                  Registered: {new Date(vehicle.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card mt-6" style={{ background: 'var(--maroon-50)', border: '1px solid var(--maroon-200)' }}>
        <h3 className="font-bold text-lg mb-3" style={{ color: 'var(--primary-maroon)' }}>Important Information</h3>
        <ul className="space-y-2 text-sm" style={{ color: 'var(--primary-dark)' }}>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>You must register and get approval for your vehicle before booking parking</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>You can register multiple vehicles (bike, car, etc.)</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Admin will verify and approve your vehicle registration</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Only approved vehicles can be used for parking bookings</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default MyVehicles;
