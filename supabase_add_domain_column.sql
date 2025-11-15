-- Phase 3: Add developer domain column to user_profiles table
-- Run this script in your Supabase SQL Editor

-- Add domain column to user_profiles table
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS domain VARCHAR(50) CHECK (domain IN ('Frontend', 'Backend', 'Fullstack'));

-- Create an index on domain for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_domain ON user_profiles(domain);

-- Comment to explain the column
COMMENT ON COLUMN user_profiles.domain IS 'Developer specialization: Frontend, Backend, or Fullstack. Only applicable for Developer role.';
