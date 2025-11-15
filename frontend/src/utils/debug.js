// Debug utilities for authentication testing
export const logAuthState = (user, session) => {
  console.log('=== AUTH DEBUG ===');
  console.log('User:', user);
  console.log('Session:', session);
  console.log('Environment Variables:');
  console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
  console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Missing');
  console.log('VITE_FLASK_API_URL:', import.meta.env.VITE_FLASK_API_URL);
  console.log('==================');
};

export const testBackendConnection = async () => {
  try {
    const apiUrl = import.meta.env.VITE_FLASK_API_URL || 'http://127.0.0.1:5001';
    const response = await fetch(`${apiUrl}/api/health`);
    const data = await response.json();
    console.log('Backend health check:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Backend connection failed:', error);
    return { success: false, error: error.message };
  }
};