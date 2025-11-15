import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import axios from 'axios';

function TesterDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [latestBug, setLatestBug] = useState(null);

  const API_URL = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyBugs();
    }
  }, [user]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/signin');
    } else {
      setUser(user);
    }
  };

  const fetchMyBugs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/bugs/user/${user.id}`);
      setBugs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching bugs:', error);
      setMessage({ type: 'error', text: 'Failed to load bugs' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    try {
      setSubmitLoading(true);
      setMessage({ type: '', text: '' });

      const response = await axios.post(`${API_URL}/api/analyze`, {
        title: formData.title,
        description: formData.description,
        created_by: user.id
      });

      const analyzedBug = response.data.data;
      setLatestBug(analyzedBug);
      setMessage({ type: 'success', text: '🎉 Bug submitted and analyzed successfully! AI predictions are ready.' });
      setFormData({ title: '', description: '' });

      fetchMyBugs();
    } catch (error) {
      console.error('Error submitting bug:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to submit bug. Please try again.'
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return 'bg-blue-100 text-blue-800';
      case 'In Progress': return 'bg-purple-100 text-purple-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-blue-600">🐞BugZero - Tester Dashboard</h1>
            <button
              onClick={handleSignOut}
              className="text-gray-700 hover:text-blue-600 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome, Tester!</h2>
          <p className="text-gray-600">Email: {user?.email}</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Submit New Bug Report</h3>

          {message.text && (
            <div className={`mb-4 p-4 rounded-md ${
              message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Bug Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Login button not responding on mobile"
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Bug Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="6"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe the bug in detail: steps to reproduce, expected behavior, actual behavior..."
                required
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-md font-semibold hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitLoading ? 'Analyzing with AI...' : 'Submit Bug for AI Analysis'}
            </button>
          </form>
        </div>

        {latestBug && (
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-lg p-6 mb-8 border border-blue-200">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="text-2xl">🤖</span> AI Analysis Results
              </h3>
              <button
                onClick={() => setLatestBug(null)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <div className="bg-white rounded-lg p-5 mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">Bug #{latestBug.id}: {latestBug.title}</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="bg-gradient-to-br from-red-50 to-orange-50 p-3 rounded-lg border border-red-200">
                  <p className="text-xs text-gray-600 mb-1">Severity</p>
                  <p className={`font-bold ${getSeverityColor(latestBug.severity).includes('red') ? 'text-red-700' : getSeverityColor(latestBug.severity).includes('orange') ? 'text-orange-700' : getSeverityColor(latestBug.severity).includes('yellow') ? 'text-yellow-700' : 'text-green-700'}`}>
                    {latestBug.severity}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-xs text-gray-600 mb-1">Status</p>
                  <p className="font-bold text-blue-700">{latestBug.status}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-lg border border-purple-200">
                  <p className="text-xs text-gray-600 mb-1">ETA</p>
                  <p className="font-bold text-purple-700">{latestBug.eta}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
                  <p className="text-xs text-gray-600 mb-1">Assigned To</p>
                  <p className="font-bold text-green-700 text-sm">{latestBug.suggested_developer}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-5">
              <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <span>💡</span> AI Suggested Fix
              </h5>
              <p className="text-gray-700 leading-relaxed">{latestBug.suggested_fix}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">My Submitted Bugs</h3>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading bugs...</p>
            </div>
          ) : bugs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No bugs submitted yet. Submit your first bug above!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Suggestion</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ETA</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Suggested Dev</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bugs.map((bug) => (
                    <tr key={bug.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{bug.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="font-medium">{bug.title}</div>
                        <div className="text-gray-500 text-xs mt-1">{new Date(bug.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getSeverityColor(bug.severity)}`}>
                          {bug.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(bug.status)}`}>
                          {bug.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 max-w-xs">
                        <div className="truncate" title={bug.suggested_fix}>
                          {bug.suggested_fix}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{bug.eta}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{bug.suggested_developer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TesterDashboard;
