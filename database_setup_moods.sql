-- Create moods table for storing daily moods
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS moods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mood TEXT NOT NULL CHECK (mood IN ('happy', 'calm', 'neutral', 'sad', 'stressed')),
  mood_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, mood_date) -- One mood per user per day
);

-- Enable Row Level Security
ALTER TABLE moods ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own moods
CREATE POLICY "Users can view their own moods"
ON moods FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can insert their own moods
CREATE POLICY "Users can insert their own moods"
ON moods FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own moods
CREATE POLICY "Users can update their own moods"
ON moods FOR UPDATE
USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_moods_user_date ON moods(user_id, mood_date);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_moods_updated_at
BEFORE UPDATE ON moods
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

