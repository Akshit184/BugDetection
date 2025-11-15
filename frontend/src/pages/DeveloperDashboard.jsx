import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import axios from 'axios';

function DeveloperDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const API_URL = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchAssignedBugs();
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

  const fetchAssignedBugs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/bugs/assigned/${user.id}`);
      setBugs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching bugs:', error);
      setMessage({ type: 'error', text: 'Failed to load assigned bugs' });
    } finally {
      setLoading(false);
    }
  };

  const handleViewBug = (bug) => {
    setSelectedBug(bug);
    setStatus(bug.status);
    setShowModal(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedBug) return;

    try {
      await axios.put(`${API_URL}/api/bugs/${selectedBug.id}`, {
        status: status
      });

      setMessage({ type: 'success', text: 'Bug status updated successfully!' });
      setShowModal(false);
      fetchAssignedBugs();
    } catch (error) {
      console.error('Error updating bug:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to update bug status'
      });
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

  const stats = {
    total: bugs.length,
    open: bugs.filter(b => b.status === 'Open').length,
    inProgress: bugs.filter(b => b.status === 'In Progress').length,
    resolved: bugs.filter(b => b.status === 'Resolved').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-purple-600">🐞BugZero - Developer Dashboard</h1>
            <button
              onClick={handleSignOut}
              className="text-gray-700 hover:text-purple-600 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome, Developer!</h2>
          <p className="text-gray-600">Email: {user?.email}</p>
        </div>

        {message.text && (
          <div className={`mb-4 p-4 rounded-md ${
            message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6 border border-blue-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 mb-1">Assigned Bugs</p>
                <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <div className="text-4xl">📋</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-xl shadow-lg p-6 border border-sky-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-sky-600 mb-1">To Do</p>
                <p className="text-3xl font-bold text-sky-900">{stats.open}</p>
              </div>
              <div className="text-4xl">📝</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl shadow-lg p-6 border border-purple-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 mb-1">In Progress</p>
                <p className="text-3xl font-bold text-purple-900">{stats.inProgress}</p>
              </div>
              <div className="text-4xl">⚙️</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 mb-1">Resolved</p>
                <p className="text-3xl font-bold text-green-900">{stats.resolved}</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">My Assigned Bugs</h3>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading bugs...</p>
            </div>
          ) : bugs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No bugs assigned to you yet. Great job!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bugs.map((bug) => (
                <div key={bug.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">#{bug.id} - {bug.title}</h4>
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getSeverityColor(bug.severity)}`}>
                          {bug.severity}
                        </span>
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(bug.status)}`}>
                          {bug.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{bug.description}</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg p-4 mb-3">
                    <h5 className="font-bold text-indigo-900 text-sm mb-2 flex items-center gap-2">
                      <span className="text-base">🤖</span> AI Suggested Fix
                    </h5>
                    <p className="text-sm text-gray-900 leading-relaxed">{bug.suggested_fix}</p>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>⏱️ ETA: {bug.eta}</span>
                      <span>📅 Created: {new Date(bug.created_at).toLocaleDateString()}</span>
                    </div>
                    <button
                      onClick={() => handleViewBug(bug)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition text-sm font-medium"
                    >
                      Update Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && selectedBug && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Update Bug Status - #{selectedBug.id}</h3>

            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">{selectedBug.title}</h4>
              <p className="text-sm text-gray-600 mb-4">{selectedBug.description}</p>

              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg p-5">
                <h5 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                  <span className="text-xl">🤖</span> AI-Powered Recommendations
                </h5>
                <div className="space-y-3">
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">💡 Suggested Fix</p>
                    <p className="text-sm text-gray-900 font-medium">{selectedBug.suggested_fix}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">⏱️ Estimated Time</p>
                    <p className="text-sm text-purple-700 font-bold">{selectedBug.eta}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
              <p className="text-xs text-gray-500 mt-2">
                Update the status based on your progress. Mark as "Resolved" when the bug is fixed.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeveloperDashboard;
