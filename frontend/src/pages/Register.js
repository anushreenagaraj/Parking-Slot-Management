import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, Mail, User, Hash, Phone, Building, ParkingSquare } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    employee_id: '',
    phone: '',
    department: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${BACKEND_URL}/api/auth/register`, formData);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #FDF2F4 0%, #F9FAFB 100%)', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '800px' }}>
        <div className="card" style={{ padding: '3rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="logo-icon" style={{ width: '64px', height: '64px', margin: '0 auto 1.5rem' }}>
              <ParkingSquare className="w-8 h-8 text-white" />
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-maroon)', marginBottom: '0.5rem' }}>Create Account</h1>
            <p style={{ color: 'var(--gray-500)', fontSize: '1rem' }}>Register as an employee</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="form-input-icon">
                  <User className="icon w-5 h-5" />
                  <input
                    data-testid="register-name-input"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Employee ID</label>
                <div className="form-input-icon">
                  <Hash className="icon w-5 h-5" />
                  <input
                    data-testid="register-employee-id-input"
                    type="text"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="EMP0001"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="form-input-icon">
                  <Mail className="icon w-5 h-5" />
                  <input
                    data-testid="register-email-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="john@company.com"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="form-input-icon">
                  <Lock className="icon w-5 h-5" />
                  <input
                    data-testid="register-password-input"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="form-input-icon">
                  <Phone className="icon w-5 h-5" />
                  <input
                    data-testid="register-phone-input"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="+1234567890"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <div className="form-input-icon">
                  <Building className="icon w-5 h-5" />
                  <input
                    data-testid="register-department-input"
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Engineering"
                  />
                </div>
              </div>
            </div>

            <button
              data-testid="register-submit-button"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
              style={{ marginTop: '1.5rem' }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary-maroon)', fontWeight: '700', textDecoration: 'none' }}>
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
