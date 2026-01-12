import { useState } from 'react'
import { supabase } from '../lib/supabase'
import ElectricBorder from '../components/ElectricBorder'
import SplashCursor from '../components/SplashCursor'
import FloatingLines from '../components/FloatingLines'
import ClickSpark from '../components/ClickSpark'
import GradientText from '../components/GradientText'
import '../styles/Auth.css'

function Auth() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ClickSpark sparkColor="#6366F1" sparkSize={8} sparkRadius={20} sparkCount={12}>
      <div className="auth-container">
        {/* SplashCursor - Full screen fluid background (z-index: 1) */}
        <SplashCursor />

        {/* FloatingLines - Behind login card (z-index: 2) */}
        <div className="floating-lines-wrapper">
          <FloatingLines
            linesGradient={['#6366F1', '#A5B4FC', '#8B5CF6']}
            enabledWaves={['middle', 'bottom']}
            lineCount={[4, 3]}
            lineDistance={[4, 3]}
            animationSpeed={0.8}
            interactive={true}
            parallax={true}
            parallaxStrength={0.15}
            mixBlendMode="screen"
          />
        </div>

        {/* ElectricBorder wraps the login card (z-index: 3) */}
        <ElectricBorder
          color="#6366F1"
          speed={1.2}
          chaos={0.1}
          borderRadius={24}
          className="auth-electric-border"
        >
          <div className="auth-card">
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
            
            <form onSubmit={handleSubmit} className="auth-form">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
              />
              
              {error && <div className="error-message">{error}</div>}
              
              <button type="submit" disabled={loading}>
                {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Log In'}
              </button>
            </form>

            <p className="toggle-auth">
              {isSignUp ? (
                <>
                  Already have an account?{' '}
                  <button onClick={() => setIsSignUp(false)}>Log In</button>
                </>
              ) : (
                <>
                  Don't have an account?{' '}
                  <button onClick={() => setIsSignUp(true)}>Sign Up</button>
                </>
              )}
            </p>
          </div>
        </ElectricBorder>
      </div>
    </ClickSpark>
  )
}

export default Auth
