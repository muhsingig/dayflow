import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import GradientText from '../components/GradientText'
import Aurora from '../components/Aurora'
import SplashCursor from '../components/SplashCursor'
import ClickSpark from '../components/ClickSpark'
import WeeklyView from '../components/WeeklyView'
import MonthlyView from '../components/MonthlyView'
import '../styles/Calendar.css'

function Calendar({ user, onBack }) {
  const [view, setView] = useState('weekly') // 'weekly' or 'monthly'
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [accentColor, setAccentColor] = useState('#6366F1')

  // Load user accent color
  useEffect(() => {
    loadUserSettings()
  }, [user])

  // Load plans
  useEffect(() => {
    fetchPlans()
  }, [])

  const loadUserSettings = async () => {
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('accent_color')
        .eq('user_id', user.id)
        .single()

      if (data?.accent_color) {
        setAccentColor(data.accent_color)
      } else {
        const localProfile = localStorage.getItem('dayflow_profile')
        if (localProfile) {
          const parsed = JSON.parse(localProfile)
          if (parsed.accentColor) {
            setAccentColor(parsed.accentColor)
          }
        }
      }
    } catch (error) {
      console.error('Error loading user settings:', error)
    }
  }

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) throw error
      setPlans(data || [])
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }

  // Navigate weeks/months
  const navigateWeek = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + (direction * 7))
    setCurrentDate(newDate)
  }

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(newDate.getMonth() + direction)
    setCurrentDate(newDate)
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  return (
    <ClickSpark sparkColor={accentColor} sparkSize={8} sparkRadius={20} sparkCount={12}>
      <div className="calendar-container">
        {/* Aurora background */}
        <Aurora
          colorStops={[accentColor, '#A5B4FC', '#8B5CF6']}
          amplitude={1.2}
          blend={0.6}
        />

        {/* SplashCursor */}
        <SplashCursor />

        {/* Calendar content */}
        <div className="calendar-content">
          <header className="calendar-header">
            <button onClick={onBack} className="back-btn">
              ← Back
            </button>
            <h1>
              <GradientText
                colors={[accentColor, '#A5B4FC', '#8B5CF6']}
                animationSpeed={6}
                direction="horizontal"
              >
                Calendar
              </GradientText>
            </h1>
          </header>

          {/* View Toggle */}
          <div className="view-toggle">
            <button
              className={`view-btn ${view === 'weekly' ? 'active' : ''}`}
              onClick={() => setView('weekly')}
            >
              Week
            </button>
            <button
              className={`view-btn ${view === 'monthly' ? 'active' : ''}`}
              onClick={() => setView('monthly')}
            >
              Month
            </button>
          </div>

          {/* Calendar Views */}
          {loading ? (
            <div className="calendar-loading">Loading calendar...</div>
          ) : (
            <>
              {view === 'weekly' ? (
                <WeeklyView
                  currentDate={currentDate}
                  plans={plans}
                  onNavigate={navigateWeek}
                  onGoToToday={goToToday}
                  accentColor={accentColor}
                />
              ) : (
                <MonthlyView
                  currentDate={currentDate}
                  plans={plans}
                  onNavigate={navigateMonth}
                  onGoToToday={goToToday}
                  onDateSelect={(date) => {
                    setCurrentDate(date)
                    setView('weekly')
                  }}
                  accentColor={accentColor}
                />
              )}
            </>
          )}
        </div>
      </div>
    </ClickSpark>
  )
}

export default Calendar

