// Browser Notification System for DayFlow
// This prepares the foundation for reminder notifications

/**
 * Request notification permission from the user
 * @returns {Promise<boolean>} True if permission granted, false otherwise
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications')
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }

  return false
}

/**
 * Show a browser notification
 * @param {string} title - Notification title
 * @param {object} options - Notification options
 */
export function showNotification(title, options = {}) {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications')
    return
  }

  if (Notification.permission !== 'granted') {
    console.log('Notification permission not granted')
    return
  }

  const notificationOptions = {
    body: options.body || '',
    icon: options.icon || '/vite.svg',
    badge: options.badge || '/vite.svg',
    tag: options.tag || 'dayflow-reminder',
    requireInteraction: options.requireInteraction || false,
    ...options,
  }

  new Notification(title, notificationOptions)
}

/**
 * Schedule a reminder notification
 * @param {string} planTitle - Title of the plan
 * @param {Date} reminderTime - When to show the notification
 * @param {string} planTime - Optional time display
 */
export function scheduleReminder(planTitle, reminderTime, planTime = '') {
  const now = new Date()
  const timeUntilReminder = reminderTime - now

  if (timeUntilReminder <= 0) {
    console.log('Reminder time is in the past')
    return null
  }

  const timeoutId = setTimeout(() => {
    const body = planTime 
      ? `Time: ${planTime}`
      : 'Don\'t forget!'

    showNotification(`Reminder: ${planTitle}`, {
      body: body,
      tag: `reminder-${Date.now()}`,
      requireInteraction: true,
    })
  }, timeUntilReminder)

  return timeoutId
}

/**
 * Check and schedule reminders for all plans
 * @param {Array} plans - Array of plan objects with reminder_time
 */
export async function checkAndScheduleReminders(plans) {
  // Request permission first
  const hasPermission = await requestNotificationPermission()
  
  if (!hasPermission) {
    console.log('Notification permission not granted')
    return
  }

  const now = new Date()
  const activePlans = plans.filter(
    (plan) => 
      !plan.completed && 
      plan.reminder_time && 
      new Date(plan.reminder_time) > now
  )

  // Clear existing reminders (in a real app, you'd track these)
  // For now, we'll just schedule new ones

  activePlans.forEach((plan) => {
    scheduleReminder(
      plan.title,
      new Date(plan.reminder_time),
      plan.time
    )
  })

  console.log(`Scheduled ${activePlans.length} reminder(s)`)
}

