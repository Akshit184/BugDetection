from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from supabase import create_client
import json
import google.generativeai as genai
from google.generativeai import types

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize Supabase client
supabase_url = os.getenv('SUPABASE_URL')
supabase_key = os.getenv('SUPABASE_KEY')

supabase = None
if supabase_url and supabase_key:
    try:
        supabase = create_client(supabase_url, supabase_key)
        print("✓ Supabase client initialized successfully")
    except Exception as e:
        print(f"Warning: Could not initialize Supabase client: {e}")
        supabase = None

# Initialize Gemini client
# Using Gemini 2.5 Flash for fast, efficient AI analysis
gemini_api_key = os.getenv('GEMINI_API_KEY')
gemini_client = None
if gemini_api_key:
    try:
        genai.configure(api_key=gemini_api_key)
        gemini_client = True  # Mark as configured
        print("✓ Gemini AI client initialized successfully")
    except Exception as e:
        print(f"Warning: Could not initialize Gemini client: {e}")
        gemini_client = None

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok', 
        'message': 'Backend is running',
        'supabase': 'connected' if supabase else 'not configured',
        'gemini': 'connected' if gemini_client else 'not configured'
    }), 200

@app.route('/api/users/profile', methods=['POST'])
def save_user_profile():
    """Save user profile with role and domain after sign up"""
    try:
        data = request.json
        user_id = data.get('user_id')
        name = data.get('name')
        role = data.get('role')
        domain = data.get('domain')
        
        if not all([user_id, name, role]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        if supabase:
            profile_data = {
                'user_id': user_id,
                'name': name,
                'role': role
            }
            
            if role == 'Developer' and domain:
                profile_data['domain'] = domain
            
            result = supabase.table('user_profiles').upsert(profile_data).execute()
            
            return jsonify({'message': 'Profile saved successfully', 'data': result.data}), 200
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/profile/<user_id>', methods=['GET'])
def get_user_profile(user_id):
    """Get user profile by user ID"""
    try:
        if supabase:
            result = supabase.table('user_profiles').select('*').eq('user_id', user_id).execute()
            
            if result.data and len(result.data) > 0:
                return jsonify({'data': result.data[0]}), 200
            else:
                return jsonify({'error': 'Profile not found'}), 404
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/all', methods=['GET'])
def get_all_users():
    """Get all users with their profiles"""
    try:
        if supabase:
            result = supabase.table('user_profiles').select('*').execute()
            return jsonify({'data': result.data}), 200
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analyze', methods=['POST'])
def analyze_bug():
    """Analyze bug using AI and predict severity, fix, eta, domain, and auto-assign developer"""
    try:
        data = request.json
        title = data.get('title', '')
        description = data.get('description', '')
        created_by = data.get('created_by', '')
        
        if not all([title, description]):
            return jsonify({'error': 'Missing required fields: title and description'}), 400
        
        if not gemini_client:
            return jsonify({'error': 'Gemini AI not configured'}), 500
        
        # Create AI prompt for intelligent analysis
        system_instruction = """You are an expert software engineer analyzing bug reports. 
Analyze each bug report carefully and provide varied, context-specific predictions.
Always respond with valid JSON only."""

        user_prompt = f"""Analyze this bug report and provide detailed predictions in JSON format.

Bug Title: {title}
Bug Description: {description}

Please analyze and provide:
1. severity: One of "Critical", "High", "Medium", or "Low" based on impact and urgency
2. suggested_fix: A brief, actionable technical suggestion on how to fix this bug (2-3 sentences)
3. eta: Estimated time to fix (e.g., "2-4 hours", "1-2 days", "3-5 days")
4. domain: The development domain best suited for this bug - one of "Frontend", "Backend", or "Fullstack"

Respond ONLY with valid JSON in this exact format:
{{
  "severity": "Critical|High|Medium|Low",
  "suggested_fix": "description of fix",
  "eta": "time estimate",
  "domain": "Frontend|Backend|Fullstack"
}}"""

        # Call Gemini API with error handling
        try:
            model = genai.GenerativeModel(
                model_name="gemini-2.0-flash-exp",
                system_instruction=system_instruction,
                generation_config={
                    "temperature": 0.9,
                    "response_mime_type": "application/json"
                }
            )
            response = model.generate_content(user_prompt)
            
            # Parse AI response
            ai_result = json.loads(response.text)
        except Exception as gemini_error:
            print(f"Gemini API error: {str(gemini_error)}")
            # Fallback to default values if Gemini fails
            ai_result = {
                "severity": "Medium",
                "suggested_fix": "Investigate the issue further and check browser console for errors",
                "eta": "2-4 hours",
                "domain": "Fullstack"
            }
        
        # Validate severity
        valid_severities = ['Critical', 'High', 'Medium', 'Low']
        severity = ai_result.get('severity', 'Medium')
        if severity not in valid_severities:
            severity = 'Medium'
        
        # Validate and extract domain
        valid_domains = ['Frontend', 'Backend', 'Fullstack']
        predicted_domain = ai_result.get('domain', 'Fullstack')
        if predicted_domain not in valid_domains:
            predicted_domain = 'Fullstack'
        
        # Query Supabase to find a developer with matching domain
        assigned_developer_id = None
        assigned_developer_name = "Available Developer"
        
        if supabase:
            try:
                # First try to find developer with exact domain match
                dev_result = supabase.table('user_profiles').select('user_id, name').eq('role', 'Developer').eq('domain', predicted_domain).limit(1).execute()
                
                if dev_result.data and len(dev_result.data) > 0:
                    assigned_developer_id = dev_result.data[0]['user_id']
                    assigned_developer_name = dev_result.data[0]['name']
                else:
                    # If no match found, try Fullstack developers
                    fullstack_result = supabase.table('user_profiles').select('user_id, name').eq('role', 'Developer').eq('domain', 'Fullstack').limit(1).execute()
                    
                    if fullstack_result.data and len(fullstack_result.data) > 0:
                        assigned_developer_id = fullstack_result.data[0]['user_id']
                        assigned_developer_name = fullstack_result.data[0]['name']
                    else:
                        # If still no match, get any developer
                        any_dev_result = supabase.table('user_profiles').select('user_id, name').eq('role', 'Developer').limit(1).execute()
                        
                        if any_dev_result.data and len(any_dev_result.data) > 0:
                            assigned_developer_id = any_dev_result.data[0]['user_id']
                            assigned_developer_name = any_dev_result.data[0]['name']
            except Exception as db_error:
                print(f"Database query error: {str(db_error)}")
        
        # Store bug in Supabase
        bug_data = {
            'title': title,
            'description': description,
            'severity': severity,
            'suggested_fix': ai_result.get('suggested_fix', 'No suggestion available'),
            'eta': ai_result.get('eta', 'Unknown'),
            'suggested_developer': f"{assigned_developer_name} ({predicted_domain})",
            'status': 'Open',
            'created_by': created_by if created_by else None,
            'assigned_to': assigned_developer_id
        }
        
        if supabase:
            result = supabase.table('bugs').insert(bug_data).execute()
            
            if result.data and len(result.data) > 0:
                return jsonify({
                    'message': 'Bug analyzed and assigned successfully',
                    'data': result.data[0],
                    'ai_predictions': {
                        'domain': predicted_domain,
                        'assigned_to': assigned_developer_name
                    }
                }), 201
            else:
                return jsonify({'error': 'Failed to save bug'}), 500
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
            
    except Exception as e:
        print(f"Error in analyze_bug: {str(e)}")
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

@app.route('/api/bugs', methods=['GET'])
def get_all_bugs():
    """Get all bugs"""
    try:
        if supabase:
            result = supabase.table('bugs').select('*').order('created_at', desc=True).execute()
            return jsonify({'data': result.data}), 200
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/bugs/user/<user_id>', methods=['GET'])
def get_user_bugs(user_id):
    """Get bugs created by a specific user"""
    try:
        if supabase:
            result = supabase.table('bugs').select('*').eq('created_by', user_id).order('created_at', desc=True).execute()
            return jsonify({'data': result.data}), 200
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/bugs/assigned/<user_id>', methods=['GET'])
def get_assigned_bugs(user_id):
    """Get bugs assigned to a specific developer"""
    try:
        if supabase:
            result = supabase.table('bugs').select('*').eq('assigned_to', user_id).order('created_at', desc=True).execute()
            return jsonify({'data': result.data}), 200
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/bugs/<int:bug_id>', methods=['PUT'])
def update_bug(bug_id):
    """Update bug status or assignment"""
    try:
        data = request.json
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        if supabase:
            update_data = {}
            
            if 'status' in data:
                update_data['status'] = data['status']
            if 'assigned_to' in data:
                update_data['assigned_to'] = data['assigned_to']
            if 'severity' in data:
                update_data['severity'] = data['severity']
            
            if not update_data:
                return jsonify({'error': 'No valid fields to update'}), 400
            
            result = supabase.table('bugs').update(update_data).eq('id', bug_id).execute()
            
            if result.data and len(result.data) > 0:
                return jsonify({'message': 'Bug updated successfully', 'data': result.data[0]}), 200
            else:
                return jsonify({'error': 'Bug not found'}), 404
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/bugs/<int:bug_id>', methods=['GET'])
def get_bug(bug_id):
    """Get a specific bug by ID"""
    try:
        if supabase:
            result = supabase.table('bugs').select('*').eq('id', bug_id).execute()
            
            if result.data and len(result.data) > 0:
                return jsonify({'data': result.data[0]}), 200
            else:
                return jsonify({'error': 'Bug not found'}), 404
        else:
            return jsonify({'error': 'Supabase not configured'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = 8000
    print(f"Starting Flask server on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)
