import '../styles/PlanItem.css'

function PlanItem({ plan, onEdit, onDelete }) {
  return (
    <div className="plan-item">
      <div className="plan-content">
        <h3 className="plan-title">{plan.title}</h3>
        {plan.time && <span className="plan-time">{plan.time}</span>}
      </div>
      <div className="plan-actions">
        <button onClick={() => onEdit(plan)} className="edit-btn">
          Edit
        </button>
        <button onClick={() => onDelete(plan.id)} className="delete-btn">
          Delete
        </button>
      </div>
    </div>
  )
}

export default PlanItem

