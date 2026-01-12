import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Settings from './pages/Settings'
import Calendar from './pages/Calendar'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState('home') // 'home', 'settings', or 'calendar'

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      // Reset to home when user logs out
      if (!session) {
        setCurrentPage('home')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="app">
      {user ? (
        currentPage === 'settings' ? (
          <Settings user={user} onBack={() => setCurrentPage('home')} />
        ) : currentPage === 'calendar' ? (
          <Calendar user={user} onBack={() => setCurrentPage('home')} />
        ) : (
          <Home 
            user={user} 
            onNavigateToSettings={() => setCurrentPage('settings')}
            onNavigateToCalendar={() => setCurrentPage('calendar')}
          />
        )
      ) : (
        <Auth />
      )}
    </div>
  )
}

export default App

