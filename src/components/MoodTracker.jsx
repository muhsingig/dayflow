import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import '../styles/MoodTracker.css'

/**
 * MoodTracker Component
 * 
 * Shows a beautiful mood selection modal once per day.
 * Allows users to select and save their daily mood.
 */
function MoodTracker({ user, onClose, accentColor = '#6366F1' }) {
  const [selectedMood, setSelectedMood] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const moods = [
    { id: 'happy', emoji: '😄', label: 'Happy', color: '#FBBF24', bg: '#FEF3C7' },
    { id: 'calm', emoji: '🙂', label: 'Calm', color: '#3B82F6', bg: '#DBEAFE' },
    { id: 'neutral', emoji: '😐', label: 'Neutral', color: '#6B7280', bg: '#F3F4F6' },
    { id: 'sad', emoji: '😔', label: 'Sad', color: '#8B5CF6', bg: '#EDE9FE' },
    { id: 'stressed', emoji: '😩', label: 'Stressed', color: '#EF4444', bg: '#FEE2E2' }
  ]

  const handleMoodSelect = (moodId) => {
    setSelectedMood(moodId)
    setError('')
  }

  const handleSave = async () => {
    if (!selectedMood) {
      setError('Please select a mood')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get today's date in YYYY-MM-DD format
      const today = new Date()
      const year = today.getFullYear()
      const month = String(today.getMonth() + 1).padStart(2, '0')
      const day = String(today.getDate()).padStart(2, '0')
      const moodDate = `${year}-${month}-${day}`

      // Upsert mood (insert or update if exists)
      const { error } = await supabase
        .from('moods')
        .upsert(
          {
            user_id: user.id,
            mood: selectedMood,
            mood_date: moodDate,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: 'user_id,mood_date'
          }
        )

      if (error) throw error

      // Close modal after successful save
      setTimeout(() => {
        onClose()
      }, 300)
    } catch (error) {
      console.error('Error saving mood:', error)
      setError('Failed to save mood. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSkip = () => {
    // Save skip preference to localStorage (optional)
    const today = new Date().toISOString().split('T')[0]
    localStorage.setItem(`dayflow_mood_skipped_${today}`, 'true')
    onClose()
  }

  return (
    <div className="mood-tracker-overlay" onClick={onClose}>
      <div className="mood-tracker-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mood-tracker-header">
          <h2>How are you feeling today?</h2>
          <p className="mood-tracker-subtitle">Take a moment to check in with yourself</p>
        </div>

        <div className="mood-options">
          {moods.map((mood) => (
            <button
              key={mood.id}
              className={`mood-option ${selectedMood === mood.id ? 'selected' : ''}`}
              onClick={() => handleMoodSelect(mood.id)}
              style={{
                '--mood-color': mood.color,
                '--mood-bg': mood.bg
              }}
            >
              <div className="mood-emoji">{mood.emoji}</div>
              <div className="mood-label">{mood.label}</div>
            </button>
          ))}
        </div>

        {error && (
          <div className="mood-error">{error}</div>
        )}

        <div className="mood-tracker-actions">
          <button
            onClick={handleSkip}
            className="mood-skip-btn"
            disabled={loading}
          >
            Skip
          </button>
          <button
            onClick={handleSave}
            className="mood-save-btn"
            disabled={loading || !selectedMood}
            style={{
              backgroundColor: selectedMood ? accentColor : '#D1D5DB',
              cursor: selectedMood ? 'pointer' : 'not-allowed'
            }}
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default MoodTracker

