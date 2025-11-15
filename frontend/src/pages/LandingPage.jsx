import { Link } from 'react-router-dom';

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  🐞BugZero AI
                </h1>
              </div>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <a href="#about" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition">
                    About
                  </a>
                  <a href="#features" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition">
                    Features
                  </a>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/signin"
                className="text-gray-700 hover:text-blue-600 px-4 py-2 rounded-md text-sm font-medium transition"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 animate-fade-in">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              AI-Powered Bug Prioritization
            </span>
            <br />
            <span className="text-gray-800">& Assignment Tool</span>
          </h1>
          <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
            Streamline your bug tracking workflow with intelligent prioritization and automatic assignment.
            Let AI handle the complexity while your team focuses on solving problems.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link
              to="/signup"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-2xl transform hover:-translate-y-1 transition"
            >
              Get Started Free
            </Link>
            <a
              href="#features"
              className="bg-white text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold border-2 border-gray-200 hover:border-blue-600 hover:text-blue-600 transition"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* About Section */}
        <div id="about" className="mt-32">
          <div className="bg-white rounded-2xl shadow-xl p-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">About BugZero AI</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              BugZero AI revolutionizes bug management by combining intelligent prioritization with seamless team collaboration.
              Our platform uses advanced AI to analyze bug reports, assign priority levels, and automatically route issues to the right developers.
              Say goodbye to manual triage and hello to efficiency.
            </p>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-blue-200">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4 shadow-md">
                <span className="text-3xl">🤖</span>
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">AI Prioritization</h3>
              <p className="text-gray-700 leading-relaxed">
                Automatically prioritize bugs based on severity, impact, and urgency using advanced AI algorithms.
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-purple-200">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4 shadow-md">
                <span className="text-3xl">👥</span>
              </div>
              <h3 className="text-xl font-bold text-purple-900 mb-3">Smart Assignment</h3>
              <p className="text-gray-700 leading-relaxed">
                Intelligently assign bugs to developers based on expertise, workload, and availability.
              </p>
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 border border-pink-200">
              <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center mb-4 shadow-md">
                <span className="text-3xl">📊</span>
              </div>
              <h3 className="text-xl font-bold text-pink-900 mb-3">Role-Based Dashboards</h3>
              <p className="text-gray-700 leading-relaxed">
                Customized views for Testers, Developers, and Managers to track progress efficiently.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white mt-20 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-500">
            © 2025 BugZero AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
