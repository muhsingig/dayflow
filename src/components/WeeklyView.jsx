import { useMemo } from 'react'
import PlanItem from './PlanItem'
import '../styles/WeeklyView.css'

/**
 * WeeklyView Component
 * 
 * Displays 7 days in a row with tasks grouped by day.
 * Shows task counts and highlights today.
 */
function WeeklyView({ currentDate, plans, onNavigate, onGoToToday, accentColor }) {
  // Get the week's dates (Sunday to Saturday)
  const weekDates = useMemo(() => {
    const dates = []
    const startOfWeek = new Date(currentDate)
    const day = startOfWeek.getDay()
    const diff = startOfWeek.getDate() - day // Get Sunday of this week
    startOfWeek.setDate(diff)

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)
      dates.push(date)
    }
    return dates
  }, [currentDate])

  // Check if a date is today
  const isToday = (date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Get tasks for a specific date
  const getTasksForDate = (date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const dateToCheck = new Date(date)
    dateToCheck.setHours(0, 0, 0, 0)

    // Match plans based on day field and actual date
    return plans.filter(plan => {
      if (plan.day === 'today') {
        // Show "today" plans on today's date
        return dateToCheck.getTime() === today.getTime()
      }
      if (plan.day === 'tomorrow') {
        // Show "tomorrow" plans on tomorrow's date
        return dateToCheck.getTime() === tomorrow.getTime()
      }
      return false
    })
  }

  // Format date for display
  const formatDate = (date) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return {
      dayName: days[date.getDay()],
      dayNumber: date.getDate(),
      month: months[date.getMonth()],
      isToday: isToday(date)
    }
  }

  // Get week range for header
  const weekRange = useMemo(() => {
    const start = weekDates[0]
    const end = weekDates[6]
    const startMonth = start.toLocaleDateString('en-US', { month: 'short' })
    const endMonth = end.toLocaleDateString('en-US', { month: 'short' })
    
    if (startMonth === endMonth) {
      return `${startMonth} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`
    }
    return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${start.getFullYear()}`
  }, [weekDates])

  return (
    <div className="weekly-view">
      {/* Navigation Header */}
      <div className="week-navigation">
        <button onClick={() => onNavigate(-1)} className="nav-btn">
          ←
        </button>
        <div className="week-range">
          <h2>{weekRange}</h2>
          <button onClick={onGoToToday} className="today-btn" style={{ color: accentColor }}>
            Today
          </button>
        </div>
        <button onClick={() => onNavigate(1)} className="nav-btn">
          →
        </button>
      </div>

      {/* Week Grid */}
      <div className="week-grid">
        {weekDates.map((date, index) => {
          const dateInfo = formatDate(date)
          const dayTasks = getTasksForDate(date)
          const activeTasks = dayTasks.filter(t => !t.completed)
          const completedTasks = dayTasks.filter(t => t.completed)

          return (
            <div
              key={index}
              className={`week-day ${dateInfo.isToday ? 'today' : ''}`}
            >
              <div className="week-day-header">
                <div className="week-day-name">{dateInfo.dayName}</div>
                <div className={`week-day-number ${dateInfo.isToday ? 'today-number' : ''}`}>
                  {dateInfo.dayNumber}
                </div>
                <div className="week-day-month">{dateInfo.month}</div>
              </div>

              <div className="week-day-tasks">
                {activeTasks.length > 0 && (
                  <div className="week-task-count active-count">
                    {activeTasks.length} active
                  </div>
                )}
                {completedTasks.length > 0 && (
                  <div className="week-task-count completed-count">
                    {completedTasks.length} done
                  </div>
                )}
                {dayTasks.length === 0 && (
                  <div className="week-empty">No tasks</div>
                )}
              </div>

              {/* Show first 3 tasks preview */}
              {activeTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="week-task-preview">
                  <span className="week-task-priority">
                    {task.priority === 'high' ? '🔴' : task.priority === 'low' ? '🟢' : '🟡'}
                  </span>
                  <span className="week-task-title">{task.title}</span>
                </div>
              ))}
              {activeTasks.length > 3 && (
                <div className="week-task-more">
                  +{activeTasks.length - 3} more
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default WeeklyView

