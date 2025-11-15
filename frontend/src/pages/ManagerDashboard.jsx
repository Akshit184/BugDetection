import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import axios from 'axios';

function ManagerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [assignedTo, setAssignedTo] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const API_URL = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchAllBugs();
      fetchDevelopers();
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

  const fetchAllBugs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/bugs`);
      setBugs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching bugs:', error);
      setMessage({ type: 'error', text: 'Failed to load bugs' });
    } finally {
      setLoading(false);
    }
  };

  const fetchDevelopers = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/all`);
      const allUsers = response.data.data || [];
      const devs = allUsers.filter(u => u.role === 'Developer');
      setDevelopers(devs);
    } catch (error) {
      console.error('Error fetching developers:', error);
    }
  };

  const handleUpdateBug = (bug) => {
    setSelectedBug(bug);
    setAssignedTo(bug.assigned_to || '');
    setStatus(bug.status || 'Open');
    setShowModal(true);
  };

  const handleSaveChanges = async () => {
    if (!selectedBug) return;

    try {
      const updateData = {};
      if (assignedTo !== selectedBug.assigned_to) {
        updateData.assigned_to = assignedTo || null;
      }
      if (status !== selectedBug.status) {
        updateData.status = status;
      }

      if (Object.keys(updateData).length === 0) {
        setMessage({ type: 'error', text: 'No changes to save' });
        return;
      }

      await axios.put(`${API_URL}/api/bugs/${selectedBug.id}`, updateData);

      setMessage({ type: 'success', text: 'Bug updated successfully!' });
      setShowModal(false);
      fetchAllBugs();
    } catch (error) {
      console.error('Error updating bug:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to update bug'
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

  const getDeveloperName = (userId) => {
    const dev = developers.find(d => d.user_id === userId);
    return dev ? dev.name : 'Unassigned';
  };

  const stats = {
    total: bugs.length,
    open: bugs.filter(b => b.status === 'Open').length,
    inProgress: bugs.filter(b => b.status === 'In Progress').length,
    resolved: bugs.filter(b => b.status === 'Resolved').length,
    critical: bugs.filter(b => b.severity === 'Critical').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-indigo-600"> 🐞BugZero - Manager Dashboard</h1>
            <button
              onClick={handleSignOut}
              className="text-gray-700 hover:text-indigo-600 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome, Manager!</h2>
          <p className="text-gray-600">Email: {user?.email}</p>
        </div>

        {message.text && (
          <div className={`mb-4 p-4 rounded-md ${
            message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6 border border-blue-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 mb-1">Total Bugs</p>
                <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-xl shadow-lg p-6 border border-sky-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-sky-600 mb-1">Open</p>
                <p className="text-3xl font-bold text-sky-900">{stats.open}</p>
              </div>
              <div className="text-4xl">🆕</div>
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

          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl shadow-lg p-6 border border-red-200 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600 mb-1">Critical</p>
                <p className="text-3xl font-bold text-red-900">{stats.critical}</p>
              </div>
              <div className="text-4xl">🔥</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">All Bugs - AI Suggestions & Assignment</h3>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading bugs...</p>
            </div>
          ) : bugs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No bugs reported yet.</p>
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Suggested Dev</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ETA</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="text-indigo-600 font-medium">💡 {bug.suggested_developer}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {getDeveloperName(bug.assigned_to)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{bug.eta}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handleUpdateBug(bug)}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && selectedBug && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Manage Bug #{selectedBug.id}</h3>

            <div className="mb-4">
              <h4 className="font-semibold text-gray-900">{selectedBug.title}</h4>
              <p className="text-sm text-gray-600 mt-2">{selectedBug.description}</p>
            </div>

            <div className="mb-4 p-5 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-xl">
              <h5 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🤖</span> AI-Powered Recommendations
              </h5>
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">💡 Suggested Fix</p>
                  <p className="text-sm text-gray-900 font-medium">{selectedBug.suggested_fix}</p>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">👤 Recommended Developer</p>
                  <p className="text-sm text-indigo-700 font-bold">{selectedBug.suggested_developer}</p>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">⏱️ Estimated Time</p>
                  <p className="text-sm text-purple-700 font-bold">{selectedBug.eta}</p>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Assign to Developer</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Unassigned</option>
                {developers.map((dev) => (
                  <option key={dev.user_id} value={dev.user_id}>
                    {dev.name} {dev.name === selectedBug.suggested_developer && '(AI Suggested)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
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

export default ManagerDashboard;
