import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { ParkingSquare, Edit2, Check } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ManageSlots = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [editingSlot, setEditingSlot] = useState(null);

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/slots`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSlots(response.data);
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSlotStatus = async (slotId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${BACKEND_URL}/api/slots/${slotId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Slot status updated successfully');
      setEditingSlot(null);
      fetchSlots();
    } catch (error) {
      toast.error('Failed to update slot status');
    }
  };

  const filteredSlots = slots.filter((slot) => {
    if (filter === 'all') return true;
    return slot.status === filter;
  });

  const statusColors = {
    available: 'bg-green-100 text-green-800 border-green-200',
    occupied: 'bg-red-100 text-red-800 border-red-200',
    maintenance: 'bg-amber-100 text-amber-800 border-amber-200',
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div data-testid="manage-slots-page" className="fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Parking Slots</h1>
        <p className="text-gray-600">Update slot status and availability</p>
      </div>

      <div className="filter-tabs">
        {['all', 'available', 'occupied', 'maintenance'].map((status) => (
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSlots.map((slot) => (
            <div
              key={slot.id}
              data-testid={`slot-${slot.id}`}
              className={`card-hover p-4 rounded-xl border-2 ${statusColors[slot.status]}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ParkingSquare className="w-5 h-5" />
                  <span className="font-bold text-lg">{slot.slot_number}</span>
                </div>
                <button
                  data-testid={`edit-slot-${slot.id}`}
                  onClick={() => setEditingSlot(editingSlot === slot.id ? null : slot.id)}
                  className="p-2 hover:bg-white rounded-lg transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm space-y-1 mb-3">
                <p className="font-semibold">{slot.location}</p>
                <p className="text-xs opacity-75">{slot.floor}</p>
              </div>
              {editingSlot === slot.id ? (
                <select
                  data-testid={`status-select-${slot.id}`}
                  value={slot.status}
                  onChange={(e) => updateSlotStatus(slot.id, e.target.value)}
                  className="w-full p-2 rounded-lg border-2 border-gray-300 text-sm font-semibold"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              ) : (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold">
                  {slot.status.charAt(0).toUpperCase() + slot.status.slice(1)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageSlots;
