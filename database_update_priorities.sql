-- Add priority column to plans table
-- Run this in your Supabase SQL Editor

ALTER TABLE plans
ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high'));

-- Update existing plans to have medium priority (if any exist)
UPDATE plans
SET priority = 'medium'
WHERE priority IS NULL;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_plans_priority ON plans(priority);

