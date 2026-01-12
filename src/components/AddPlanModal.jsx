import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { getSuggestions, getDefaultSuggestions } from '../lib/taskSuggestions'
import '../styles/AddPlanModal.css'

function AddPlanModal({ plan, selectedDay, onClose, onSave }) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [day, setDay] = useState(selectedDay)
  const [reminderTime, setReminderTime] = useState('')
  const [priority, setPriority] = useState('medium') // Priority state: 'low', 'medium', 'high'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Get suggestions based on title input
  const suggestions = useMemo(() => {
    if (!plan && title.trim().length >= 2) {
      return getSuggestions(title)
    } else if (!plan && title.trim().length === 0) {
      return getDefaultSuggestions()
    }
    return []
  }, [title, plan])

  useEffect(() => {
    if (plan) {
      setTitle(plan.title || '')
      setTime(plan.time || '')
      setDay(plan.day || selectedDay)
      setPriority(plan.priority || 'medium') // Load priority from plan
      // Format reminder_time for datetime-local input (YYYY-MM-DDTHH:mm)
      if (plan.reminder_time) {
        const date = new Date(plan.reminder_time)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        setReminderTime(`${year}-${month}-${day}T${hours}:${minutes}`)
      } else {
        setReminderTime('')
      }
    } else {
      setTitle('')
      setTime('')
      setDay(selectedDay)
      setReminderTime('')
      setPriority('medium') // Default to medium for new tasks
    }
  }, [plan, selectedDay])

  // Handle suggestion click - auto-fill title and time
  const handleSuggestionClick = (suggestion) => {
    setTitle(suggestion.title)
    if (suggestion.time) {
      setTime(suggestion.time)
    }
    // Clear suggestions after selection
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Title is required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      // Convert reminder_time to ISO string if provided
      let reminderTimeValue = null
      if (reminderTime) {
        reminderTimeValue = new Date(reminderTime).toISOString()
      }

      if (plan) {
        // Update existing plan
        const { error } = await supabase
          .from('plans')
          .update({
            title: title.trim(),
            time: time.trim() || null,
            day: day,
            priority: priority, // Save priority
            reminder_time: reminderTimeValue,
          })
          .eq('id', plan.id)

        if (error) throw error
      } else {
        // Create new plan
        const { error } = await supabase.from('plans').insert({
          user_id: user.id,
          title: title.trim(),
          time: time.trim() || null,
          day: day,
          priority: priority, // Save priority
          reminder_time: reminderTimeValue,
        })

        if (error) throw error
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Error saving plan:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{plan ? 'Edit Plan' : 'Add Plan'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to do?"
              required
              disabled={loading}
              autoFocus={!plan}
            />
            
            {/* Show suggestions only when adding (not editing) and suggestions exist */}
            {!plan && suggestions.length > 0 && (
              <div className="suggestions-container">
                <div className="suggestions-label">
                  {title.trim().length >= 2 ? 'Suggestions' : 'Popular tasks'}
                </div>
                <div className="suggestions-list">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      type="button"
                      className="suggestion-chip"
                      onClick={() => handleSuggestionClick(suggestion)}
                      disabled={loading}
                    >
                      <span className="suggestion-title">{suggestion.title}</span>
                      {suggestion.time && (
                        <span className="suggestion-time">{suggestion.time}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="time">Time (optional)</label>
            <input
              id="time"
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="e.g., 9:00 AM"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="day">Day</label>
            <select
              id="day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              disabled={loading}
            >
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <div className="priority-selector">
              <button
                type="button"
                className={`priority-option ${priority === 'low' ? 'active' : ''} priority-low`}
                onClick={() => setPriority('low')}
                disabled={loading}
              >
                <span className="priority-emoji">🟢</span>
                <span className="priority-label">Low</span>
              </button>
              <button
                type="button"
                className={`priority-option ${priority === 'medium' ? 'active' : ''} priority-medium`}
                onClick={() => setPriority('medium')}
                disabled={loading}
              >
                <span className="priority-emoji">🟡</span>
                <span className="priority-label">Medium</span>
              </button>
              <button
                type="button"
                className={`priority-option ${priority === 'high' ? 'active' : ''} priority-high`}
                onClick={() => setPriority('high')}
                disabled={loading}
              >
                <span className="priority-emoji">🔴</span>
                <span className="priority-label">High</span>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reminder-time">Reminder (optional)</label>
            <input
              id="reminder-time"
              type="datetime-local"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              disabled={loading}
              min={new Date().toISOString().slice(0, 16)}
            />
            <small className="form-hint">
              Set a reminder notification for this plan
            </small>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : plan ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddPlanModal
