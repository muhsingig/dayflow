import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import '../styles/AddPlanModal.css'

function AddPlanModal({ plan, selectedDay, onClose, onSave }) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [day, setDay] = useState(selectedDay)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (plan) {
      setTitle(plan.title || '')
      setTime(plan.time || '')
      setDay(plan.day || selectedDay)
    } else {
      setTitle('')
      setTime('')
      setDay(selectedDay)
    }
  }, [plan, selectedDay])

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

      if (plan) {
        // Update existing plan
        const { error } = await supabase
          .from('plans')
          .update({
            title: title.trim(),
            time: time.trim() || null,
            day: day,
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
            />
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

