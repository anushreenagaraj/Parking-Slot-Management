import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ParkingSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Calendar,
  Users,
  TrendingUp,
  MapPin,
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AdminHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/statistics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const occupancyRate = Math.round((stats.occupied_slots / stats.total_slots) * 100);

  return (
    <div data-testid="admin-home" className="fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <ParkingSquare className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{stats.total_slots}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Total Assets</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Parking capacity</p>
        </div>

        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <CheckCircle className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{stats.available_slots}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Available</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Ready to book</p>
        </div>

        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <XCircle className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{stats.occupied_slots}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Occupied</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Currently in use</p>
        </div>

        <div className="stat-card card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <AlertCircle className="w-8 h-8" style={{ color: 'var(--primary-maroon)' }} />
            <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-maroon)' }}>{stats.maintenance_slots}</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.25rem' }}>Maintenance</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>Under repair</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card card p-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            <p className="text-sm font-semibold text-gray-700">Pending Requests</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.pending_requests}</p>
        </div>

        <div className="stat-card card p-6">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            <p className="text-sm font-semibold text-gray-700">Today's Bookings</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.today_bookings}</p>
        </div>

        <div className="stat-card card p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            <p className="text-sm font-semibold text-gray-700">No-Shows</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.no_show_count}</p>
        </div>

        <div className="stat-card card p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
            <p className="text-sm font-semibold text-gray-700">Open Concerns</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.open_concerns}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today at a Glance */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Today at a Glance</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                  <span className="text-sm font-semibold text-gray-700">Occupancy Rate</span>
                </div>
                <span className="text-2xl font-bold" style={{ color: 'var(--primary-maroon)' }}>{occupancyRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all"
                  style={{ 
                    width: `${occupancyRate}%`,
                    background: 'linear-gradient(90deg, var(--primary-maroon), var(--primary-dark))'
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {stats.occupied_slots} of {stats.total_slots} assets occupied
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                <span className="text-sm font-semibold text-gray-700">Peak Window</span>
              </div>
              <p className="text-xl font-bold text-gray-900">12:00 PM - 2:00 PM</p>
              <p className="text-xs text-gray-500 mt-1">Highest booking activity period</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                <span className="text-sm font-semibold text-gray-700">Busiest Zone</span>
              </div>
              <p className="text-xl font-bold text-gray-900">Zone A</p>
              <p className="text-xs text-gray-500 mt-1">Most utilized parking area</p>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">System Health</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Asset Utilization</span>
                <span className="text-sm font-bold" style={{ color: 'var(--primary-maroon)' }}>
                  {occupancyRate}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all"
                  style={{ 
                    width: `${occupancyRate}%`,
                    background: 'linear-gradient(90deg, var(--primary-maroon), var(--primary-dark))'
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Availability</span>
                <span className="text-sm font-bold text-green-600">
                  {Math.round((stats.available_slots / stats.total_slots) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all"
                  style={{ width: `${(stats.available_slots / stats.total_slots) * 100}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Maintenance Rate</span>
                <span className="text-sm font-bold text-amber-600">
                  {Math.round((stats.maintenance_slots / stats.total_slots) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-amber-600 h-3 rounded-full transition-all"
                  style={{ width: `${(stats.maintenance_slots / stats.total_slots) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
