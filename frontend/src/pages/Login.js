import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, Mail, ParkingSquare } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/auth/login`, {
        email,
        password,
      });

      onLogin(response.data.token, response.data.user);
      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #FDF2F4 0%, #F9FAFB 100%)', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div className="card" style={{ padding: '3rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="logo-icon" style={{ width: '64px', height: '64px', margin: '0 auto 1.5rem' }}>
              <ParkingSquare className="w-8 h-8 text-white" />
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-maroon)', marginBottom: '0.5rem' }}>Welcome Back</h1>
            <p style={{ color: 'var(--gray-500)', fontSize: '1rem' }}>Sign in to your parking account</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="form-input-icon">
                <Mail className="icon w-5 h-5" />
                <input
                  data-testid="login-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="you@company.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="form-input-icon">
                <Lock className="icon w-5 h-5" />
                <input
                  data-testid="login-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              data-testid="login-submit-button"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
              style={{ marginTop: '1.5rem' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: 'var(--primary-maroon)', fontWeight: '700', textDecoration: 'none' }}>
                Register here
              </Link>
            </p>
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--maroon-50)', borderRadius: '8px', border: '1px solid var(--maroon-200)' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary-maroon)', marginBottom: '0.5rem' }}>Demo Credentials:</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--primary-dark)', marginBottom: '0.25rem' }}>Admin: admin@company.com / admin123</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--primary-dark)' }}>Employee: employee1@company.com / password1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
