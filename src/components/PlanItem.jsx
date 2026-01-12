import ElectricBorder from './ElectricBorder'
import '../styles/PlanItem.css'

function PlanItem({ plan, onEdit, onDelete, onToggle }) {
  const handleCheckboxChange = () => {
    if (onToggle) {
      onToggle(plan.id, !plan.completed)
    }
  }

  const formatReminderTime = (reminderTime) => {
    if (!reminderTime) return null
    
    const date = new Date(reminderTime)
    const now = new Date()
    const diff = date - now
    
    // If reminder is in the past, don't show it
    if (diff < 0) return null
    
    const hours = date.getHours()
    const minutes = date.getMinutes()
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    const displayMinutes = minutes.toString().padStart(2, '0')
    
    // Check if it's today or tomorrow
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const reminderDate = new Date(date)
    reminderDate.setHours(0, 0, 0, 0)
    
    const daysDiff = Math.floor((reminderDate - today) / (1000 * 60 * 60 * 24))
    
    let datePrefix = ''
    if (daysDiff === 0) {
      datePrefix = 'Today'
    } else if (daysDiff === 1) {
      datePrefix = 'Tomorrow'
    } else {
      const month = date.toLocaleDateString('en-US', { month: 'short' })
      const day = date.getDate()
      datePrefix = `${month} ${day}`
    }
    
    return `${datePrefix} at ${displayHours}:${displayMinutes} ${ampm}`
  }

  const reminderDisplay = formatReminderTime(plan.reminder_time)

  // Get priority badge info
  const getPriorityInfo = (priority) => {
    const priorities = {
      low: { emoji: '🟢', label: 'Low', className: 'priority-badge-low' },
      medium: { emoji: '🟡', label: 'Medium', className: 'priority-badge-medium' },
      high: { emoji: '🔴', label: 'High', className: 'priority-badge-high' }
    }
    return priorities[priority] || priorities.medium
  }

  const priorityInfo = getPriorityInfo(plan.priority || 'medium')

  // If completed, wrap with ElectricBorder
  if (plan.completed) {
    return (
      <ElectricBorder
        color="#22C55E"
        speed={1.5}
        chaos={0.08}
        borderRadius={16}
        className="plan-item-electric-border"
      >
        <div className={`plan-item completed`}>
          <div className="plan-content">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={plan.completed || false}
                onChange={handleCheckboxChange}
                className="plan-checkbox"
              />
              <span className="checkmark"></span>
            </label>
            <div className="plan-text">
              <div className="plan-title-row">
                <h3 className={`plan-title strikethrough`}>
                  {plan.title}
                </h3>
                <span className={`priority-badge ${priorityInfo.className}`} title={priorityInfo.label}>
                  {priorityInfo.emoji}
                </span>
              </div>
              <div className="plan-meta">
                {plan.time && (
                  <span className={`plan-time completed-time`}>
                    {plan.time}
                  </span>
                )}
                {reminderDisplay && (
                  <span className="plan-reminder">
                    🔔 {reminderDisplay}
                  </span>
                )}
              </div>
            </div>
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
      </ElectricBorder>
    )
  }

  // Regular (non-completed) plan item
  return (
    <div className={`plan-item`}>
      <div className="plan-content">
        <label className="checkbox-container">
          <input
            type="checkbox"
            checked={plan.completed || false}
            onChange={handleCheckboxChange}
            className="plan-checkbox"
          />
          <span className="checkmark"></span>
        </label>
        <div className="plan-text">
          <div className="plan-title-row">
            <h3 className={`plan-title`}>
              {plan.title}
            </h3>
            <span className={`priority-badge ${priorityInfo.className}`} title={priorityInfo.label}>
              {priorityInfo.emoji}
            </span>
          </div>
          <div className="plan-meta">
            {plan.time && (
              <span className={`plan-time`}>
                {plan.time}
              </span>
            )}
            {reminderDisplay && (
              <span className="plan-reminder">
                🔔 {reminderDisplay}
              </span>
            )}
          </div>
        </div>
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
