-- BugZero Bugs Table Setup
-- Run this script in your Supabase SQL Editor

-- Create bugs table for BugZero application
CREATE TABLE IF NOT EXISTS bugs (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('Critical', 'High', 'Medium', 'Low')),
    suggested_fix TEXT,
    eta VARCHAR(100),
    suggested_developer VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bugs_created_by ON bugs(created_by);
CREATE INDEX IF NOT EXISTS idx_bugs_assigned_to ON bugs(assigned_to);
CREATE INDEX IF NOT EXISTS idx_bugs_status ON bugs(status);
CREATE INDEX IF NOT EXISTS idx_bugs_severity ON bugs(severity);

-- Enable Row Level Security
ALTER TABLE bugs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view all bugs
CREATE POLICY "Users can view all bugs" ON bugs
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Policy: Users can insert their own bugs
CREATE POLICY "Users can insert bugs" ON bugs
    FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Policy: Authenticated users can update bugs
CREATE POLICY "Authenticated users can update bugs" ON bugs
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_bugs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_bugs_timestamp
    BEFORE UPDATE ON bugs
    FOR EACH ROW
    EXECUTE FUNCTION update_bugs_updated_at();
