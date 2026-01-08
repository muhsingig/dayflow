import PlanItem from './PlanItem'
import '../styles/PlanList.css'

function PlanList({ plans, onEdit, onDelete }) {
  if (plans.length === 0) {
    return (
      <div className="empty-state">
        <p>No plans yet. Click the + button to add one!</p>
      </div>
    )
  }

  return (
    <div className="plan-list">
      {plans.map((plan) => (
        <PlanItem
          key={plan.id}
          plan={plan}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default PlanList

