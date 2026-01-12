import PlanItem from './PlanItem'
import '../styles/PlanList.css'

function PlanList({ plans, onEdit, onDelete, onToggle }) {
  // Priority order: high > medium > low
  const priorityOrder = { high: 3, medium: 2, low: 1 }
  
  // Sort function: by priority (high first), then by creation time
  const sortByPriority = (a, b) => {
    const priorityA = priorityOrder[a.priority] || priorityOrder.medium
    const priorityB = priorityOrder[b.priority] || priorityOrder.medium
    
    if (priorityA !== priorityB) {
      return priorityB - priorityA // Higher priority first
    }
    
    // If same priority, sort by creation time (newer first)
    return new Date(b.created_at) - new Date(a.created_at)
  }

  const activePlans = plans
    .filter((plan) => !plan.completed)
    .sort(sortByPriority)
  
  const completedPlans = plans
    .filter((plan) => plan.completed)
    .sort(sortByPriority)

  // No plans at all
  if (plans.length === 0) {
    return (
      <div className="empty-state empty-state-primary">
        <div className="empty-state-icon">🌿</div>
        <h3 className="empty-state-title">Your day is clear</h3>
        <p className="empty-state-message">
          Add your first plan to get started
        </p>
        <p className="empty-state-hint">
          Click the + button below to add a plan
        </p>
      </div>
    )
  }

  return (
    <div className="plan-list-container">
      {/* Active Plans Section */}
      {activePlans.length > 0 ? (
        <div className="plans-section">
          <div className="section-header">
            <h2 className="section-title">Active Plans</h2>
            <span className="section-count">{activePlans.length}</span>
          </div>
          <div className="plan-list">
            {activePlans.map((plan) => (
              <PlanItem
                key={plan.id}
                plan={plan}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggle={onToggle}
              />
            ))}
          </div>
        </div>
      ) : (
        // No active plans but has completed
        completedPlans.length > 0 && (
          <div className="empty-state empty-state-secondary">
            <div className="empty-state-icon">✨</div>
            <h3 className="empty-state-title">All done!</h3>
            <p className="empty-state-message">
              You've completed all your plans
            </p>
            <p className="empty-state-hint">
              Great job! 🎉
            </p>
          </div>
        )
      )}

      {/* Completed Plans Section */}
      {completedPlans.length > 0 && (
        <div className="plans-section completed-section">
          <div className="section-header">
            <h2 className="section-title">Completed</h2>
            <span className="section-count">{completedPlans.length}</span>
          </div>
          <div className="plan-list">
            {completedPlans.map((plan) => (
              <PlanItem
                key={plan.id}
                plan={plan}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggle={onToggle}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PlanList
