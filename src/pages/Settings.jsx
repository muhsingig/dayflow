import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import GradientText from '../components/GradientText'
import Aurora from '../components/Aurora'
import SplashCursor from '../components/SplashCursor'
import ClickSpark from '../components/ClickSpark'
import '../styles/Settings.css'

function Settings({ user, onBack }) {
  // Profile state
  const [displayName, setDisplayName] = useState('')
  const [avatar, setAvatar] = useState('')
  const [theme, setTheme] = useState('light')
  const [accentColor, setAccentColor] = useState('#6366F1')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Accent color presets
  const accentColors = [
    { name: 'Indigo', value: '#6366F1' },
    { name: 'Purple', value: '#8B5CF6' },
    { name: 'Pink', value: '#EC4899' },
    { name: 'Blue', value: '#3B82F6' },
    { name: 'Green', value: '#22C55E' },
    { name: 'Orange', value: '#F97316' },
    { name: 'Red', value: '#EF4444' },
    { name: 'Teal', value: '#14B8A6' }
  ]

  // Load user profile on mount
  useEffect(() => {
    loadProfile()
  }, [user])

  const loadProfile = async () => {
    try {
      setLoading(true)
      
      // Try to load from Supabase first
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is fine for new users
        console.error('Error loading profile:', error)
      }

      if (data) {
        setDisplayName(data.display_name || '')
        setAvatar(data.avatar_url || '')
        setTheme(data.theme || 'light')
        setAccentColor(data.accent_color || '#6366F1')
      } else {
        // Fallback to local storage
        const localProfile = localStorage.getItem('dayflow_profile')
        if (localProfile) {
          const parsed = JSON.parse(localProfile)
          setDisplayName(parsed.displayName || '')
          setAvatar(parsed.avatar || '')
          setTheme(parsed.theme || 'light')
          setAccentColor(parsed.accentColor || '#6366F1')
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      // Fallback to local storage
      const localProfile = localStorage.getItem('dayflow_profile')
      if (localProfile) {
        const parsed = JSON.parse(localProfile)
        setDisplayName(parsed.displayName || '')
        setAvatar(parsed.avatar || '')
        setTheme(parsed.theme || 'light')
        setAccentColor(parsed.accentColor || '#6366F1')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setMessage('')

      const profileData = {
        user_id: user.id,
        display_name: displayName,
        avatar_url: avatar,
        theme: theme,
        accent_color: accentColor,
        updated_at: new Date().toISOString()
      }

      // Save to Supabase
      const { error: supabaseError } = await supabase
        .from('user_profiles')
        .upsert(profileData, { onConflict: 'user_id' })

      if (supabaseError) {
        console.error('Error saving to Supabase:', supabaseError)
      }

      // Also save to local storage as fallback
      localStorage.setItem('dayflow_profile', JSON.stringify({
        displayName,
        avatar,
        theme,
        accentColor
      }))

      // Apply theme and accent color immediately
      applyTheme(theme)
      applyAccentColor(accentColor)

      setMessage('Settings saved successfully! ✨')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error saving profile:', error)
      setMessage('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // For now, we'll use a simple data URL
    // In production, you'd upload to Supabase Storage
    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatar(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const applyTheme = (newTheme) => {
    document.documentElement.setAttribute('data-theme', newTheme)
    if (newTheme === 'dark') {
      document.body.style.background = '#0F172A'
      document.body.style.color = '#F9FAFB'
    } else {
      document.body.style.background = '#F9FAFB'
      document.body.style.color = '#111827'
    }
  }

  const applyAccentColor = (color) => {
    document.documentElement.style.setProperty('--color-primary', color)
  }

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme)
    applyTheme(newTheme)
  }

  const handleAccentColorChange = (color) => {
    setAccentColor(color)
    applyAccentColor(color)
  }

  if (loading) {
    return (
      <div className="settings-loading">
        <div className="loading">Loading settings...</div>
      </div>
    )
  }

  return (
    <ClickSpark sparkColor={accentColor} sparkSize={8} sparkRadius={20} sparkCount={12}>
      <div className="settings-container">
        {/* Aurora background */}
        <Aurora
          colorStops={[accentColor, '#A5B4FC', '#8B5CF6']}
          amplitude={1.2}
          blend={0.6}
        />

        {/* SplashCursor */}
        <SplashCursor />

        {/* Settings content */}
        <div className="settings-content">
          <header className="settings-header">
            <button onClick={onBack} className="back-btn">
              ← Back
            </button>
            <h1>
              <GradientText
                colors={[accentColor, '#A5B4FC', '#8B5CF6']}
                animationSpeed={6}
                direction="horizontal"
              >
                Settings
              </GradientText>
            </h1>
          </header>

          <div className="settings-body">
            {message && (
              <div className={`settings-message ${message.includes('success') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}

            {/* Profile Section */}
            <section className="settings-section">
              <h2>Profile</h2>
              
              <div className="form-group">
                <label htmlFor="displayName">Display Name</label>
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="avatar">Avatar</label>
                <div className="avatar-upload">
                  {avatar && (
                    <img src={avatar} alt="Avatar" className="avatar-preview" />
                  )}
                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="avatar-input"
                  />
                  <label htmlFor="avatar" className="avatar-label">
                    {avatar ? 'Change Avatar' : 'Upload Avatar'}
                  </label>
                </div>
              </div>
            </section>

            {/* Appearance Section */}
            <section className="settings-section">
              <h2>Appearance</h2>
              
              <div className="form-group">
                <label>Theme</label>
                <div className="theme-toggle">
                  <button
                    className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                    onClick={() => handleThemeChange('light')}
                  >
                    ☀️ Light
                  </button>
                  <button
                    className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                    onClick={() => handleThemeChange('dark')}
                  >
                    🌙 Dark
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Accent Color</label>
                <div className="color-picker">
                  {accentColors.map((color) => (
                    <button
                      key={color.value}
                      className={`color-option ${accentColor === color.value ? 'active' : ''}`}
                      style={{ backgroundColor: color.value }}
                      onClick={() => handleAccentColorChange(color.value)}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Save Button */}
            <div className="settings-actions">
              <button
                onClick={handleSave}
                disabled={saving}
                className="save-btn"
                style={{ backgroundColor: accentColor }}
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ClickSpark>
  )
}

export default Settings

