import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const email = (formData.email || '').trim().toLowerCase();
    const password = (formData.password || '').trim();

    try {
      // Sign in with Supabase Auth using context
      const { data: authData, error: authError } = await signIn(email, password);

      if (authError) {
        const msg = (authError.message || '').toLowerCase();
        let errorMessage = authError.message || 'An error occurred during sign in';

        if (msg.includes('invalid') || (msg.includes('email') && msg.includes('password'))) {
          errorMessage = 'Invalid email or password. Please check your credentials and try again.';
        } else if (msg.includes('email') && msg.includes('not') && msg.includes('confirmed')) {
          errorMessage = 'Please verify your email address before signing in. Check your inbox for a verification email.';
        } else if (msg.includes('too many')) {
          errorMessage = 'Too many login attempts. Please wait a few minutes and try again.';
        }

        throw new Error(errorMessage);
      }

      if (authData?.user) {
        try {
          // Get user profile to determine role
          const apiUrl = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:5001';
          const response = await axios.get(`${apiUrl}/api/users/profile/${authData.user.id}`);

          const role = response.data.data.role;

          // Redirect based on role
          if (role === 'Tester') {
            navigate('/dashboard/tester');
          } else if (role === 'Developer') {
            navigate('/dashboard/developer');
          } else if (role === 'Manager') {
            navigate('/dashboard/manager');
          } else {
            navigate('/dashboard/tester'); // default
          }
        } catch (profileError) {
          console.error('Profile fetch error:', profileError);
          // If profile fetch fails, default to tester dashboard
          navigate('/dashboard/tester');
        }
      }
    } catch (err) {
      console.error('SignIn error:', err);
      setError(err.message || 'An error occurred during sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🐞BugZero AI
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500">
              Sign up
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg transform hover:-translate-y-0.5 transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
