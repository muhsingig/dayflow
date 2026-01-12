-- Phase 5: Add reminder_time column to plans table
-- Run this in your Supabase SQL Editor

-- Add reminder_time column (timestamp, nullable)
ALTER TABLE plans
ADD COLUMN IF NOT EXISTS reminder_time TIMESTAMP WITH TIME ZONE;

-- Verify the column was added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'plans' AND column_name = 'reminder_time';

-- Note: RLS policies already cover UPDATE operations, so reminder_time updates will work automatically

