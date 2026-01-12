/**
 * Smart Day Planner
 * 
 * Automatically distributes tasks across Morning, Afternoon, and Evening
 * based on task importance and type.
 */

/**
 * Categorize a task's importance based on keywords and patterns
 * @param {string} title - Task title
 * @returns {string} - 'important', 'medium', or 'light'
 */
function categorizeTaskImportance(title) {
  const lowerTitle = title.toLowerCase()

  // Important tasks (should go in morning)
  const importantKeywords = [
    'meeting', 'call', 'deadline', 'urgent', 'important', 'project',
    'work', 'presentation', 'interview', 'exam', 'test', 'due'
  ]

  // Light tasks (can go in evening)
  const lightKeywords = [
    'read', 'watch', 'relax', 'meditate', 'yoga', 'sleep', 'rest',
    'entertainment', 'hobby', 'fun', 'play', 'game', 'movie', 'tv'
  ]

  // Check for important keywords
  if (importantKeywords.some(keyword => lowerTitle.includes(keyword))) {
    return 'important'
  }

  // Check for light keywords
  if (lightKeywords.some(keyword => lowerTitle.includes(keyword))) {
    return 'light'
  }

  // Default to medium
  return 'medium'
}

/**
 * Get time slot based on period and index
 * @param {string} period - 'morning', 'afternoon', or 'evening'
 * @param {number} index - Index within the period (0, 1, 2, etc.)
 * @returns {string} - Time in format "H:MM AM/PM"
 */
function getTimeForSlot(period, index) {
  const timeSlots = {
    morning: [
      { hour: 6, minute: 0 },   // 6:00 AM
      { hour: 7, minute: 0 },   // 7:00 AM
      { hour: 8, minute: 0 },   // 8:00 AM
      { hour: 9, minute: 0 },   // 9:00 AM
      { hour: 10, minute: 0 },  // 10:00 AM
      { hour: 11, minute: 0 },  // 11:00 AM
    ],
    afternoon: [
      { hour: 12, minute: 0 },  // 12:00 PM
      { hour: 13, minute: 0 },  // 1:00 PM
      { hour: 14, minute: 0 },  // 2:00 PM
      { hour: 15, minute: 0 },  // 3:00 PM
      { hour: 16, minute: 0 },  // 4:00 PM
      { hour: 17, minute: 0 },  // 5:00 PM
    ],
    evening: [
      { hour: 18, minute: 0 },  // 6:00 PM
      { hour: 19, minute: 0 },  // 7:00 PM
      { hour: 20, minute: 0 },  // 8:00 PM
      { hour: 21, minute: 0 },  // 9:00 PM
      { hour: 22, minute: 0 },  // 10:00 PM
    ]
  }

  const slots = timeSlots[period] || timeSlots.morning
  const slot = slots[Math.min(index, slots.length - 1)]
  
  const hour12 = slot.hour > 12 ? slot.hour - 12 : slot.hour === 0 ? 12 : slot.hour
  const ampm = slot.hour >= 12 ? 'PM' : 'AM'
  const minuteStr = slot.minute.toString().padStart(2, '0')
  
  return `${hour12}:${minuteStr} ${ampm}`
}

/**
 * Plan tasks for a day
 * @param {Array} tasks - Array of task objects (must have title, day, and priority)
 * @param {string} day - 'today' or 'tomorrow'
 * @returns {Array} - Array of tasks with assigned times
 */
export function planDay(tasks, day) {
  // Filter tasks for the specified day
  const dayTasks = tasks.filter(task => task.day === day && !task.completed)

  if (dayTasks.length === 0) {
    return []
  }

  // Categorize tasks by importance
  // Priority takes precedence: high = important, low = light
  const categorized = dayTasks.map(task => {
    let importance = categorizeTaskImportance(task.title || '')
    
    // Override with priority if set
    if (task.priority === 'high') {
      importance = 'important'
    } else if (task.priority === 'low') {
      importance = 'light'
    } else if (task.priority === 'medium' && importance === 'important') {
      // Keep important if already categorized as such
      importance = 'important'
    }
    
    return {
      ...task,
      importance: importance
    }
  })

  // Separate into importance groups
  const important = categorized.filter(t => t.importance === 'important')
  const medium = categorized.filter(t => t.importance === 'medium')
  const light = categorized.filter(t => t.importance === 'light')

  // Distribute across time periods
  const planned = []

  // Morning: Important tasks first, then some medium
  let morningIndex = 0
  important.forEach(task => {
    planned.push({
      ...task,
      assignedTime: getTimeForSlot('morning', morningIndex),
      period: 'morning'
    })
    morningIndex++
  })

  // Add some medium tasks to morning if there's space
  const morningMedium = medium.slice(0, Math.max(0, 3 - important.length))
  morningMedium.forEach(task => {
    planned.push({
      ...task,
      assignedTime: getTimeForSlot('morning', morningIndex),
      period: 'morning'
    })
    morningIndex++
  })

  // Afternoon: Remaining medium tasks
  const afternoonTasks = medium.slice(morningMedium.length)
  let afternoonIndex = 0
  afternoonTasks.forEach(task => {
    planned.push({
      ...task,
      assignedTime: getTimeForSlot('afternoon', afternoonIndex),
      period: 'afternoon'
    })
    afternoonIndex++
  })

  // Evening: Light tasks
  let eveningIndex = 0
  light.forEach(task => {
    planned.push({
      ...task,
      assignedTime: getTimeForSlot('evening', eveningIndex),
      period: 'evening'
    })
    eveningIndex++
  })

  // Add any remaining tasks to afternoon
  const remainingMedium = medium.slice(afternoonTasks.length)
  remainingMedium.forEach(task => {
    planned.push({
      ...task,
      assignedTime: getTimeForSlot('afternoon', afternoonIndex),
      period: 'afternoon'
    })
    afternoonIndex++
  })

  return planned
}

/**
 * Get summary of planned day
 * @param {Array} plannedTasks - Array of planned tasks
 * @returns {Object} - Summary with counts per period
 */
export function getPlanSummary(plannedTasks) {
  const summary = {
    morning: plannedTasks.filter(t => t.period === 'morning').length,
    afternoon: plannedTasks.filter(t => t.period === 'afternoon').length,
    evening: plannedTasks.filter(t => t.period === 'evening').length,
    total: plannedTasks.length
  }
  return summary
}

