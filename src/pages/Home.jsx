import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import PlanList from '../components/PlanList'
import AddPlanModal from '../components/AddPlanModal'
import '../styles/Home.css'

function Home({ user }) {
  const [selectedDay, setSelectedDay] = useState('today')
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)

  useEffect(() => {
    fetchPlans()
  }, [])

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

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const filteredPlans = plans.filter((plan) => plan.day === selectedDay)

  return (
    <div className="home-container">
      <header className="home-header">
        <div>
          <h1>DayFlow 🌿</h1>
          <p className="subtitle">Plan your day. Gently.</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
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

      {loading ? (
        <div className="loading">Loading plans...</div>
      ) : (
        <PlanList
          plans={filteredPlans}
          onEdit={handleEditPlan}
          onDelete={handleDeletePlan}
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
    </div>
  )
}

export default Home

