import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug logging
console.log('Environment check:')
console.log('VITE_SUPABASE_URL:', supabaseUrl ? '✅ Found' : '❌ Missing')
console.log('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Found' : '❌ Missing')
console.log('All env vars:', Object.keys(import.meta.env).filter(k => k.startsWith('VITE_')))

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables')
  console.error('URL value:', supabaseUrl)
  console.error('Key value:', supabaseAnonKey ? 'Present but might be empty' : 'Completely missing')
  console.error('Make sure:')
  console.error('1. .env file exists in the project root')
  console.error('2. Variables start with VITE_')
  console.error('3. Dev server was restarted after creating .env')
}

// Create client even if env vars are missing (will fail gracefully later)
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

