import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { User, Mail, Shield, Settings, Building, Edit2, Check, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AdminProfile = ({ user, onUserUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name || '',
    employee_id: user.employee_id || '',
    phone: user.phone || '',
    department: user.department || '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const response = await axios.patch(
        `${BACKEND_URL}/api/users/me`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onUserUpdate(response.data);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      employee_id: user.employee_id || '',
      phone: user.phone || '',
      department: user.department || '',
    });
    setIsEditing(false);
  };

  return (
    <div data-testid="admin-profile" className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Administrator Profile</h1>
        <p className="page-subtitle">System administrator account details</p>
      </div>

      <div className="card" style={{ maxWidth: '800px' }}>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--primary-maroon), var(--primary-dark))' }}>
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-gray-500">System Administrator</p>
          </div>
          <div className="ml-auto">
            {isEditing ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="btn btn-primary"
                  disabled={saving}
                >
                  <Check className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn btn-secondary"
                  disabled={saving}
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary"
                data-testid="edit-admin-profile"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Full Name</label>
            {isEditing ? (
              <input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter full name"
              />
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <User className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                <span className="font-semibold text-gray-900">{user.name}</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Admin ID</label>
            {isEditing ? (
              <input
                name="employee_id"
                value={formData.employee_id}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter admin ID"
              />
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Shield className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                <span className="font-semibold text-gray-900">{user.employee_id}</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Email Address</label>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
              <span className="font-semibold text-gray-900">{user.email}</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Role</label>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Settings className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
              <span className="font-semibold text-gray-900">Administrator</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Department</label>
            {isEditing ? (
              <input
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter department"
              />
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Building className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                <span className="font-semibold text-gray-900">{user.department || 'Administration'}</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Phone</label>
            {isEditing ? (
              <input
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter phone number"
              />
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="font-semibold text-gray-900">{user.phone || 'Not Provided'}</span>
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-600 mb-2 block">Access Level</label>
            <div className="p-4 rounded-lg" style={{ background: 'var(--maroon-50)', border: '1px solid var(--maroon-200)' }}>
              <p className="text-sm font-semibold" style={{ color: 'var(--primary-maroon)' }}>Full System Access</p>
              <p className="text-xs mt-1" style={{ color: 'var(--primary-dark)' }}>Complete control over parking management, bookings, slots, and employee concerns</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="font-bold text-gray-900 mb-3">Administrator Capabilities</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Approve or reject parking booking requests</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Assign parking slots to approved bookings</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Manage parking slot status and availability</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Respond to employee concerns and queries</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>View system statistics and analytics</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Track parking usage and no-shows</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
