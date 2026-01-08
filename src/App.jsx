import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './pages/Auth'
import Home from './pages/Home'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setLoading(false)
      return
    }

    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Error getting session:', error)
        setError(error.message)
      }
      setUser(session?.user ?? null)
      setLoading(false)
    }).catch((error) => {
      console.error('Error in getSession:', error)
      setError(error.message)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  if (error) {
    return (
      <div className="loading">
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <h2 style={{ color: '#e74c3c', marginBottom: '10px' }}>Error</h2>
          <p style={{ color: '#666' }}>{error}</p>
          <p style={{ color: '#999', fontSize: '14px', marginTop: '20px' }}>
            Please check your browser console (F12) for more details.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      {user ? <Home user={user} /> : <Auth />}
    </div>
  )
}

export default App

