import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import PlanList from '../components/PlanList'
import AddPlanModal from '../components/AddPlanModal'
import MoodTracker from '../components/MoodTracker'
import { checkAndScheduleReminders } from '../lib/notifications'
import { planDay, getPlanSummary } from '../lib/smartDayPlanner'
import SplashCursor from '../components/SplashCursor'
import ClickSpark from '../components/ClickSpark'
import GradientText from '../components/GradientText'
import Aurora from '../components/Aurora'
import ProgressRing from '../components/ProgressRing'
import '../styles/Home.css'

function Home({ user, onNavigateToSettings, onNavigateToCalendar }) {
  const [selectedDay, setSelectedDay] = useState('today')
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [accentColor, setAccentColor] = useState('#6366F1') // Default accent color
  const [priorityFilter, setPriorityFilter] = useState('all') // 'all', 'high', 'medium', 'low'
  const [showMoodTracker, setShowMoodTracker] = useState(false) // Mood tracker modal

  useEffect(() => {
    fetchPlans()
    loadUserSettings()
    checkMoodForToday()
  }, [])

  // Load user accent color from settings
  const loadUserSettings = async () => {
    try {
      // Try Supabase first
      const { data } = await supabase
        .from('user_profiles')
        .select('accent_color')
        .eq('user_id', user.id)
        .single()

      if (data?.accent_color) {
        setAccentColor(data.accent_color)
        document.documentElement.style.setProperty('--color-primary', data.accent_color)
      } else {
        // Fallback to local storage
        const localProfile = localStorage.getItem('dayflow_profile')
        if (localProfile) {
          const parsed = JSON.parse(localProfile)
          if (parsed.accentColor) {
            setAccentColor(parsed.accentColor)
            document.documentElement.style.setProperty('--color-primary', parsed.accentColor)
          }
        }
      }
    } catch (error) {
      console.error('Error loading user settings:', error)
    }
  }

  // Check if mood has been set for today
  const checkMoodForToday = async () => {
    try {
      // Get today's date in YYYY-MM-DD format
      const today = new Date()
      const year = today.getFullYear()
      const month = String(today.getMonth() + 1).padStart(2, '0')
      const day = String(today.getDate()).padStart(2, '0')
      const moodDate = `${year}-${month}-${day}`

      // Check if user skipped today (localStorage check first for performance)
      const skippedToday = localStorage.getItem(`dayflow_mood_skipped_${moodDate}`)
      if (skippedToday) {
        return // User skipped, don't show tracker
      }

      // Check if mood exists for today in database
      const { data, error } = await supabase
        .from('moods')
        .select('id')
        .eq('user_id', user.id)
        .eq('mood_date', moodDate)
        .maybeSingle() // Use maybeSingle to avoid throwing error if not found

      // If no mood found, show mood tracker
      if (!data) {
        // Small delay to let page load first
        setTimeout(() => {
          setShowMoodTracker(true)
        }, 1000)
      }
    } catch (error) {
      console.error('Error checking mood:', error)
      // On error, still check localStorage and show if not skipped
      const today = new Date().toISOString().split('T')[0]
      const skippedToday = localStorage.getItem(`dayflow_mood_skipped_${today}`)
      if (!skippedToday) {
        setTimeout(() => {
          setShowMoodTracker(true)
        }, 1000)
      }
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
      
      // Schedule reminders for plans with reminder_time
      if (data && data.length > 0) {
        checkAndScheduleReminders(data)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddPlan = () => {
    setEditingPlan(null)
    setShowModal(true)
  }

  const handleEditPlan = (plan) => {
    setEditingPlan(plan)
    setShowModal(true)
  }

  const handleDeletePlan = async (id) => {
    if (!confirm('Are you sure you want to delete this plan?')) return

    try {
      const { error } = await supabase.from('plans').delete().eq('id', id)
      if (error) throw error
      fetchPlans()
    } catch (error) {
      console.error('Error deleting plan:', error)
      alert('Failed to delete plan')
    }
  }

  const handleToggleComplete = async (id, completed) => {
    try {
      const { error } = await supabase
        .from('plans')
        .update({ completed })
        .eq('id', id)

      if (error) throw error
      fetchPlans()
    } catch (error) {
      console.error('Error updating plan:', error)
      alert('Failed to update plan')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const handlePlanMyDay = async () => {
    // Get active tasks for the selected day
    const activeTasks = filteredPlans.filter(plan => !plan.completed)

    if (activeTasks.length === 0) {
      alert('No active tasks to plan! Add some tasks first.')
      return
    }

    // Confirm before planning
    const confirmMessage = `Plan ${activeTasks.length} task${activeTasks.length > 1 ? 's' : ''} for ${selectedDay === 'today' ? 'today' : 'tomorrow'}?`
    if (!confirm(confirmMessage)) return

    try {
      // Plan the day
      const plannedTasks = planDay(plans, selectedDay)
      const summary = getPlanSummary(plannedTasks)

      // Update tasks in database with assigned times
      const updatePromises = plannedTasks.map(task => {
        return supabase
          .from('plans')
          .update({ time: task.assignedTime })
          .eq('id', task.id)
      })

      await Promise.all(updatePromises)

      // Show success message with summary
      const summaryMessage = `✨ Day planned!\n\n🌅 Morning: ${summary.morning} task${summary.morning !== 1 ? 's' : ''}\n☀️ Afternoon: ${summary.afternoon} task${summary.afternoon !== 1 ? 's' : ''}\n🌙 Evening: ${summary.evening} task${summary.evening !== 1 ? 's' : ''}`
      alert(summaryMessage)

      // Refresh plans to show updated times
      fetchPlans()
    } catch (error) {
      console.error('Error planning day:', error)
      alert('Failed to plan your day. Please try again.')
    }
  }

  // Filter plans by day and priority
  const filteredPlans = plans.filter((plan) => {
    const dayMatch = plan.day === selectedDay
    const priorityMatch = priorityFilter === 'all' || plan.priority === priorityFilter || (!plan.priority && priorityFilter === 'medium')
    return dayMatch && priorityMatch
  })
  
  // Calculate completion stats for the selected day (all priorities)
  const allDayPlans = plans.filter((plan) => plan.day === selectedDay)
  const totalTasks = allDayPlans.length
  const completedTasks = allDayPlans.filter((plan) => plan.completed).length

  return (
    <ClickSpark sparkColor="#6366F1" sparkSize={8} sparkRadius={20} sparkCount={12}>
      <div className="home-container">
        {/* Aurora background animation (z-index: 1) */}
        <Aurora
          colorStops={['#6366F1', '#A5B4FC', '#8B5CF6']}
          amplitude={1.2}
          blend={0.6}
        />

        {/* SplashCursor interactive effect (z-index: 2) */}
        <SplashCursor />

        {/* Main content (z-index: 3) */}
        <div className="home-content">
        <header className="home-header">
          <div>
            <h1>
              <GradientText
                colors={['#6366F1', '#A5B4FC', '#8B5CF6']}
                animationSpeed={6}
                direction="horizontal"
              >
                DayFlow 🌿
              </GradientText>
            </h1>
            <p className="subtitle">Plan your day. Gently.</p>
          </div>
          <div className="header-actions">
            <button onClick={onNavigateToCalendar} className="calendar-btn">
              📅
            </button>
            <button onClick={onNavigateToSettings} className="settings-btn">
              ⚙️
            </button>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </header>

        <div className="day-toggle">
          <button
            className={selectedDay === 'today' ? 'active' : ''}
            onClick={() => setSelectedDay('today')}
          >
            Today
          </button>
          <button
            className={selectedDay === 'tomorrow' ? 'active' : ''}
            onClick={() => setSelectedDay('tomorrow')}
          >
            Tomorrow
          </button>
        </div>

        {/* Priority Filter */}
        <div className="priority-filter">
          <button
            className={`priority-filter-btn ${priorityFilter === 'all' ? 'active' : ''}`}
            onClick={() => setPriorityFilter('all')}
          >
            All
          </button>
          <button
            className={`priority-filter-btn ${priorityFilter === 'high' ? 'active' : ''} priority-high-filter`}
            onClick={() => setPriorityFilter('high')}
          >
            🔴 High
          </button>
          <button
            className={`priority-filter-btn ${priorityFilter === 'medium' ? 'active' : ''} priority-medium-filter`}
            onClick={() => setPriorityFilter('medium')}
          >
            🟡 Medium
          </button>
          <button
            className={`priority-filter-btn ${priorityFilter === 'low' ? 'active' : ''} priority-low-filter`}
            onClick={() => setPriorityFilter('low')}
          >
            🟢 Low
          </button>
        </div>

        {/* Progress Ring - Daily Completion */}
        {!loading && (
          <div className="progress-ring-wrapper">
            <ProgressRing
              completed={completedTasks}
              total={totalTasks}
              color={accentColor}
              size={140}
              strokeWidth={10}
            />
          </div>
        )}

        {/* Smart Day Planner Button */}
        {!loading && filteredPlans.filter(p => !p.completed).length > 0 && (
          <div className="smart-planner-wrapper">
            <button
              onClick={handlePlanMyDay}
              className="plan-day-btn"
              style={{ 
                backgroundColor: accentColor,
                '--accent-color': accentColor
              }}
            >
              ✨ Plan my day
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading plans...</div>
        ) : (
          <PlanList
            plans={filteredPlans}
            onEdit={handleEditPlan}
            onDelete={handleDeletePlan}
            onToggle={handleToggleComplete}
          />
        )}

        <button className="add-btn" onClick={handleAddPlan}>
          +
        </button>

        {showModal && (
          <AddPlanModal
            plan={editingPlan}
            selectedDay={selectedDay}
            onClose={() => {
              setShowModal(false)
              setEditingPlan(null)
            }}
            onSave={fetchPlans}
          />
        )}

        {/* Mood Tracker Modal */}
        {showMoodTracker && (
          <MoodTracker
            user={user}
            accentColor={accentColor}
            onClose={() => setShowMoodTracker(false)}
          />
        )}
        </div>
      </div>
    </ClickSpark>
  )
}

export default Home
