import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

function SignUp() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Tester',
    domain: 'Fullstack'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const email = (formData.email || '').trim().toLowerCase();
    const password = (formData.password || '').trim();

    try {
      // Sign up with Supabase Auth using context
      const { data: authData, error: authError } = await signUp(email, password, {
        name: formData.name,
        role: formData.role,
        domain: formData.role === 'Developer' ? formData.domain : null
      });

      if (authError) {
        // Improve messaging for common cases
        let errorMessage = authError.message || 'An error occurred during sign up';
        if (errorMessage.toLowerCase().includes('already') && errorMessage.toLowerCase().includes('registered')) {
          errorMessage = 'This email is already registered. Try signing in or resetting your password.';
        } else if (errorMessage.toLowerCase().includes('password')) {
          errorMessage = 'Password should be at least 6 characters long.';
        } else if (errorMessage.toLowerCase().includes('email')) {
          errorMessage = 'Please provide a valid email address.';
        }
        throw new Error(errorMessage);
      }

      if (authData?.user) {
        try {
          // Save user profile with role and domain to backend
          const apiUrl = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:5001';
          await axios.post(`${apiUrl}/api/users/profile`, {
            user_id: authData.user.id,
            name: formData.name,
            role: formData.role,
            domain: formData.role === 'Developer' ? formData.domain : null
          });

          // Redirect to sign in
          navigate('/signin', { state: { message: 'Account created successfully! Please check your email to verify your account, then sign in.' } });
        } catch (backendError) {
          console.error('Backend error:', backendError);
          // Even if backend fails, user is created in Supabase
          navigate('/signin', { state: { message: 'Account created! Please verify your email and sign in. Some profile features may need setup later.' } });
        }
      }
    } catch (err) {
      console.error('SignUp error:', err);
      setError(err.message || 'An error occurred during sign up');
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
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Create your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/signin" className="font-medium text-blue-600 hover:text-blue-500">
              Sign in
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="John Doe"
              />
            </div>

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

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Tester">Tester</option>
                <option value="Developer">Developer</option>
                <option value="Manager">Manager</option>
              </select>
            </div>

            {formData.role === 'Developer' && (
              <div>
                <label htmlFor="domain" className="block text-sm font-medium text-gray-700">
                  Developer Domain
                </label>
                <select
                  id="domain"
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Fullstack">Fullstack</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg transform hover:-translate-y-0.5 transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
