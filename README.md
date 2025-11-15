# 🐛 BugTracker AI - Intelligent Bug Prioritization & Assignment Tool

An AI-powered bug tracking and management system that intelligently prioritizes bugs and automatically assigns them to developers based on their domain expertise. Built with React, Flask, OpenAI GPT, and Supabase.

## ✨ Features

### 🎯 Phase 1 - Authentication & UI Foundation
- User registration with role-based access (Tester/Developer/Manager)
- Supabase authentication with secure session management
- Beautiful gradient UI with Tailwind CSS
- Role-based dashboard redirection

### 🤖 Phase 2 - AI-Powered Bug Management
- Real-time AI analysis using OpenAI GPT
- Automatic severity prediction (Critical/High/Medium/Low)
- Technical fix suggestions from AI
- Estimated time to resolve (ETA)
- Complete bug CRUD operations
- Manager analytics dashboard
- Developer workload tracking

### 🚀 Phase 3 - Intelligent Domain-Based Assignment
- Developer domain tracking (Frontend/Backend/Fullstack)
- AI-powered domain prediction from bug analysis
- Smart automatic assignment algorithm
- Fallback logic for optimal developer matching
- Enhanced bug display with domain context

## 🏗️ Tech Stack

**Frontend:**
- React 18 with Vite
- React Router DOM for navigation
- Tailwind CSS for styling
- Supabase JS Client for authentication
- Axios for API calls

**Backend:**
- Flask web framework
- Flask-CORS for cross-origin requests
- OpenAI GPT for AI-powered analysis
- Supabase Python Client for database

**Database:**
- Supabase (PostgreSQL with Auth)
- Row-Level Security (RLS) policies

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- Supabase account with project created
- OpenAI API key

### 1. Database Setup

Run these SQL scripts in your Supabase SQL Editor (in order):

1. **User Profiles Table**: `supabase_setup.sql`
2. **Bugs Table**: `supabase_bugs_table.sql`
3. **Domain Column (Phase 3)**: `supabase_add_domain_column.sql`

### 2. Environment Setup

The application is pre-configured with Replit Secrets:
- `OPENAI_API_KEY` - Your OpenAI API key
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Your Supabase service role key

Frontend environment (`.env` file is already configured)

### 3. Run the Application

The app is already running! Both services start automatically:
- Frontend: http://localhost:5000
- Backend: http://localhost:8000

To restart manually:
```bash
bash start.sh
```

## 📖 Usage Guide

### For Testers
1. Sign up with role "Tester"
2. Submit bugs with title and description
3. AI automatically analyzes and predicts:
   - Severity level
   - Suggested fix
   - Time estimate (ETA)
   - Required domain
   - Best matching developer
4. Track bug status in "My Bugs" table

### For Developers
1. Sign up with role "Developer"
2. **Select your domain**: Frontend, Backend, or Fullstack
3. View automatically assigned bugs
4. See AI-suggested fixes and ETAs
5. Update bug status (In Progress → Resolved)

### For Managers
1. Sign up with role "Manager"
2. View analytics dashboard with bug statistics
3. See all bugs with AI predictions
4. Reassign bugs if needed
5. Update bug status
6. Close resolved bugs

## 🧠 How Intelligence Works

### Smart Assignment Algorithm

When a bug is submitted:

1. **AI Analysis**: GPT analyzes the bug to determine:
   - Severity based on impact
   - Technical fix suggestion
   - Estimated resolution time
   - Required domain expertise

2. **Intelligent Matching**:
   ```
   ├─ Try exact domain match (Frontend bug → Frontend dev)
   ├─ If no match → Try Fullstack developers
   ├─ If still no match → Use any available developer
   └─ If no developers → Show "Available Developer"
   ```

3. **Automatic Assignment**:
   - Bug is assigned with developer's user_id
   - Display shows "Name (Domain)" format
   - Developer receives assignment immediately

### Domain Prediction Examples

**Frontend Bug:**
> "Button alignment broken on mobile. CSS fix needed."
→ Predicts: Frontend → Assigns to Frontend developer

**Backend Bug:**
> "API endpoint returning 500 error. Need input validation."
→ Predicts: Backend → Assigns to Backend developer

**Fullstack Bug:**
> "User authentication token expires too quickly."
→ Predicts: Fullstack → Assigns to Fullstack developer

## 📁 Project Structure

```
.
├── frontend/              # React + Vite frontend (Port 5000)
│   ├── src/
│   │   ├── pages/        # Dashboard components
│   │   ├── lib/          # Supabase client
│   │   └── App.jsx       # Main app with routing
│   └── package.json
│
├── backend/              # Flask backend (Port 8000)
│   ├── app.py            # Main Flask app with AI
│   └── requirements.txt
│
├── start.sh              # Unified startup script
├── supabase_setup.sql    # User profiles table
├── supabase_bugs_table.sql   # Bugs table
├── supabase_add_domain_column.sql  # Phase 3 migration
├── PHASE3_SETUP_GUIDE.md # Detailed Phase 3 guide
└── README.md             # This file
```

## 🔌 API Endpoints

### Bug Management
- `POST /api/analyze` - AI analysis and auto-assignment
- `GET /api/bugs` - Get all bugs
- `GET /api/bugs/user/:user_id` - Get user's bugs
- `GET /api/bugs/assigned/:user_id` - Get assigned bugs
- `PUT /api/bugs/:bug_id` - Update bug

### User Management
- `POST /api/users/profile` - Create profile with domain
- `GET /api/users/profile/:user_id` - Get user profile
- `GET /api/users/all` - Get all users

### Health
- `GET /api/health` - Check backend status

## 🧪 Testing the System

### Create Test Accounts

**Frontend Developer:**
- Name: Alice Frontend
- Email: alice@bugzero.com
- Domain: Frontend

**Backend Developer:**
- Name: Bob Backend
- Email: bob@bugzero.com
- Domain: Backend

**Fullstack Developer:**
- Name: Charlie Fullstack
- Email: charlie@bugzero.com
- Domain: Fullstack

### Submit Test Bugs

Test the intelligent assignment by submitting bugs with different technical contexts and watch the AI automatically assign them to the right developers!

## 📚 Documentation

- **Phase 3 Setup**: `PHASE3_SETUP_GUIDE.md` - Comprehensive Phase 3 guide
- **Completion Summary**: `PHASE3_COMPLETE.md` - What's been implemented
- **Project Overview**: `replit.md` - Full technical documentation
- **Setup Instructions**: `SETUP_INSTRUCTIONS.md` - Original setup guide

## 🔒 Security

- Row-Level Security (RLS) enabled on all tables
- API keys stored securely in environment variables
- Password hashing via Supabase Auth
- CORS configured for development

## 🐛 Troubleshooting

**Database Errors:**
- Ensure all three SQL scripts are executed in order
- Verify RLS policies are enabled

**AI Not Working:**
- Check OPENAI_API_KEY is set correctly
- Verify you have OpenAI API credits

**Frontend Not Loading:**
- Clear browser cache
- Check both servers are running (ports 5000 and 8000)

## 🎉 What's Next?

Your intelligent bug tracking system is ready! The Phase 3 upgrade brings:
- ✅ AI-powered domain prediction
- ✅ Automatic smart assignment
- ✅ Developer expertise matching
- ✅ Improved first-time assignment accuracy

Start by creating developer accounts with different domains, then submit bugs to see the intelligent assignment in action!

---

Built with ❤️ using React, Flask, OpenAI GPT, and Supabase
