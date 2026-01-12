-- Phase 2: Add completed column to plans table
-- Run this in your Supabase SQL Editor

-- Add completed column (boolean, default false)
ALTER TABLE plans
ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT false NOT NULL;

-- Verify the column was added
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'plans' AND column_name = 'completed';

-- Note: RLS policies already cover UPDATE operations, so completed status updates will work automatically

