import { useMemo, useState } from 'react'
import PlanItem from './PlanItem'
import '../styles/MonthlyView.css'

/**
 * MonthlyView Component
 * 
 * Displays full month grid with task counts/dots.
 * Click a day to view tasks for that day.
 */
function MonthlyView({ currentDate, plans, onNavigate, onGoToToday, onDateSelect, accentColor }) {
  const [selectedDate, setSelectedDate] = useState(null)

  // Get month info
  const monthInfo = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    // Get all dates in the month
    const dates = []
    for (let i = 1; i <= daysInMonth; i++) {
      dates.push(new Date(year, month, i))
    }

    // Add padding days from previous month
    const prevMonthDays = []
    const prevMonthLastDay = new Date(year, month, 0)
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      prevMonthDays.push(new Date(year, month - 1, prevMonthLastDay.getDate() - i))
    }

    // Add padding days from next month
    const nextMonthDays = []
    const totalCells = prevMonthDays.length + dates.length
    const remainingCells = 42 - totalCells // 6 rows * 7 days
    for (let i = 1; i <= remainingCells; i++) {
      nextMonthDays.push(new Date(year, month + 1, i))
    }

    return {
      year,
      month,
      monthName: currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      dates: [...prevMonthDays, ...dates, ...nextMonthDays],
      currentMonthDates: dates
    }
  }, [currentDate])

  // Check if date is today
  const isToday = (date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Check if date is in current month
  const isCurrentMonth = (date) => {
    return date.getMonth() === monthInfo.month && date.getFullYear() === monthInfo.year
  }

  // Get tasks for a date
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

  // Get task count for a date
  const getTaskCount = (date) => {
    return getTasksForDate(date).filter(t => !t.completed).length
  }

  // Get priority indicator for a date
  const getPriorityIndicator = (date) => {
    const tasks = getTasksForDate(date).filter(t => !t.completed)
    const hasHigh = tasks.some(t => t.priority === 'high')
    const hasMedium = tasks.some(t => t.priority === 'medium')
    
    if (hasHigh) return 'high'
    if (hasMedium) return 'medium'
    if (tasks.length > 0) return 'low'
    return null
  }

  // Handle date click
  const handleDateClick = (date) => {
    if (!isCurrentMonth(date)) {
      // Navigate to that month
      onNavigate(date.getMonth() - currentDate.getMonth())
      return
    }
    
    if (selectedDate && 
        selectedDate.getDate() === date.getDate() &&
        selectedDate.getMonth() === date.getMonth() &&
        selectedDate.getFullYear() === date.getFullYear()) {
      // Deselect if clicking same date
      setSelectedDate(null)
    } else {
      setSelectedDate(date)
    }
  }

  // Get tasks for selected date
  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : []

  return (
    <div className="monthly-view">
      {/* Navigation Header */}
      <div className="month-navigation">
        <button onClick={() => onNavigate(-1)} className="nav-btn">
          ←
        </button>
        <div className="month-range">
          <h2>{monthInfo.monthName}</h2>
          <button onClick={onGoToToday} className="today-btn" style={{ color: accentColor }}>
            Today
          </button>
        </div>
        <button onClick={() => onNavigate(1)} className="nav-btn">
          →
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="month-grid">
        {/* Day headers */}
        <div className="month-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
            <div key={i} className="month-weekday">{day}</div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="month-days">
          {monthInfo.dates.map((date, index) => {
            const taskCount = getTaskCount(date)
            const priority = getPriorityIndicator(date)
            const isCurrent = isCurrentMonth(date)
            const isTodayDate = isToday(date)
            const isSelected = selectedDate &&
              selectedDate.getDate() === date.getDate() &&
              selectedDate.getMonth() === date.getMonth() &&
              selectedDate.getFullYear() === date.getFullYear()

            return (
              <div
                key={index}
                className={`month-day ${!isCurrent ? 'other-month' : ''} ${isTodayDate ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => handleDateClick(date)}
              >
                <div className="month-day-number">{date.getDate()}</div>
                {taskCount > 0 && (
                  <div className={`month-day-indicator ${priority ? `priority-${priority}` : ''}`}>
                    {taskCount > 9 ? '9+' : taskCount}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Selected Date Tasks */}
      {selectedDate && selectedDateTasks.length > 0 && (
        <div className="month-selected-tasks">
          <div className="selected-date-header">
            <h3>
              {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h3>
            <button onClick={() => setSelectedDate(null)} className="close-selected">
              ×
            </button>
          </div>
          <div className="selected-tasks-list">
            {selectedDateTasks.map((task) => (
              <div key={task.id} className="selected-task-item">
                <span className="selected-task-priority">
                  {task.priority === 'high' ? '🔴' : task.priority === 'low' ? '🟢' : '🟡'}
                </span>
                <span className={`selected-task-title ${task.completed ? 'completed' : ''}`}>
                  {task.title}
                </span>
                {task.time && (
                  <span className="selected-task-time">{task.time}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MonthlyView

