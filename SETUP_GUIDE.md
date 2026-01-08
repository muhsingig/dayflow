# DayFlow Setup Guide

## Step 1: Create Supabase Account & Project

1. Go to https://supabase.com
2. Click "Start your project" or "Sign Up"
3. Sign up with your email (or use GitHub)
4. Once logged in, click "New Project"
5. Fill in:
   - **Name**: DayFlow (or any name you like)
   - **Database Password**: Create a strong password (save it somewhere safe!)
   - **Region**: Choose closest to you
6. Click "Create new project"
7. Wait 2-3 minutes for project to be created

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, click on the **Settings** icon (gear icon) in the left sidebar
2. Click on **API** in the settings menu
3. You'll see two important values:
   - **Project URL** (looks like: https://xxxxx.supabase.co)
   - **anon public** key (a long string of characters)
4. Copy both of these - you'll need them next!

## Step 3: Create .env File

1. In your project folder, create a new file named `.env` (just `.env` with no extension)
2. Open the `.env` file and add these two lines:

```
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

3. Replace `your_project_url_here` with your actual Project URL
4. Replace `your_anon_key_here` with your actual anon public key
5. Save the file

**Example:**
```
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.example
```

## Step 4: Create Database Table

1. In your Supabase dashboard, click on **SQL Editor** in the left sidebar
2. Click **New query**
3. Copy and paste this SQL code:

```sql
-- Create the plans table
CREATE TABLE plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  time TEXT,
  day TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read only their own plans
CREATE POLICY "Users can view own plans"
ON plans FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can insert their own plans
CREATE POLICY "Users can insert own plans"
ON plans FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own plans
CREATE POLICY "Users can update own plans"
ON plans FOR UPDATE
USING (auth.uid() = user_id);

-- Policy: Users can delete their own plans
CREATE POLICY "Users can delete own plans"
ON plans FOR DELETE
USING (auth.uid() = user_id);
```

4. Click **Run** (or press Ctrl+Enter)
5. You should see "Success. No rows returned"

## Step 5: Enable Email Authentication

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** is enabled (it should be by default)
3. Under Email settings, you can configure:
   - **Enable email confirmations**: Turn this OFF for now (so you can test immediately)
   - Or leave it ON if you want email verification

## Step 6: Run Your App!

1. Open terminal in your project folder
2. Run: `npm run dev`
3. Open the URL shown (usually http://localhost:5173)
4. You should see the DayFlow login page!

## Step 7: Test Your App

1. Click "Sign Up" on the login page
2. Enter an email and password (at least 6 characters)
3. Click "Sign Up"
4. You should be logged in and see the DayFlow home page!
5. Try adding a plan by clicking the "+" button

---

## Troubleshooting

**Problem**: "Missing Supabase environment variables" error
- **Solution**: Make sure your `.env` file exists and has the correct values

**Problem**: Can't sign up/login
- **Solution**: Check Supabase dashboard → Authentication → Providers → Email is enabled

**Problem**: Can't add plans
- **Solution**: Make sure you ran the SQL query to create the `plans` table

**Problem**: Plans not showing
- **Solution**: Check browser console (F12) for errors, verify RLS policies are created

