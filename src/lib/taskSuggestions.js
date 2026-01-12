/**
 * Task Suggestions Library
 * 
 * Provides smart task suggestions based on user input.
 * Matches keywords and returns suggested task titles with emojis.
 */

// Suggestion database - keyword patterns and their suggestions
const suggestionDatabase = [
  // Exercise & Fitness
  {
    keywords: ['gym', 'workout', 'exercise', 'fitness', 'train'],
    suggestions: [
      { title: 'Workout 💪', time: '6:00 AM' },
      { title: 'Gym session 💪', time: '7:00 AM' },
      { title: 'Morning workout 💪', time: '6:30 AM' }
    ]
  },
  // Study & Learning
  {
    keywords: ['study', 'learn', 'read', 'book', 'course'],
    suggestions: [
      { title: 'Focus session 📚', time: '9:00 AM' },
      { title: 'Study time 📚', time: '10:00 AM' },
      { title: 'Learning session 📚', time: '2:00 PM' }
    ]
  },
  // Reading
  {
    keywords: ['read', 'book', 'article', 'novel'],
    suggestions: [
      { title: 'Reading time 📖', time: '8:00 PM' },
      { title: 'Read book 📖', time: '9:00 PM' },
      { title: 'Evening reading 📖', time: '7:00 PM' }
    ]
  },
  // Walking & Movement
  {
    keywords: ['walk', 'stroll', 'hike', 'run', 'jog'],
    suggestions: [
      { title: 'Walk 🚶', time: '6:00 PM' },
      { title: 'Evening walk 🚶', time: '7:00 PM' },
      { title: 'Morning walk 🚶', time: '7:00 AM' }
    ]
  },
  // Meditation & Mindfulness
  {
    keywords: ['meditate', 'mindful', 'yoga', 'relax', 'calm'],
    suggestions: [
      { title: 'Mindfulness 🧘', time: '7:00 AM' },
      { title: 'Meditation 🧘', time: '6:30 AM' },
      { title: 'Yoga session 🧘', time: '8:00 AM' }
    ]
  },
  // Work & Tasks
  {
    keywords: ['work', 'meeting', 'call', 'email', 'project'],
    suggestions: [
      { title: 'Work session 💼', time: '9:00 AM' },
      { title: 'Team meeting 💼', time: '10:00 AM' },
      { title: 'Project work 💼', time: '2:00 PM' }
    ]
  },
  // Meals
  {
    keywords: ['eat', 'lunch', 'dinner', 'breakfast', 'meal', 'cook'],
    suggestions: [
      { title: 'Breakfast 🍳', time: '8:00 AM' },
      { title: 'Lunch 🍽️', time: '12:00 PM' },
      { title: 'Dinner 🍽️', time: '7:00 PM' }
    ]
  },
  // Shopping
  {
    keywords: ['shop', 'buy', 'grocery', 'store', 'market'],
    suggestions: [
      { title: 'Grocery shopping 🛒', time: '10:00 AM' },
      { title: 'Shopping 🛒', time: '2:00 PM' }
    ]
  },
  // Sleep
  {
    keywords: ['sleep', 'bed', 'rest', 'nap'],
    suggestions: [
      { title: 'Sleep 😴', time: '10:00 PM' },
      { title: 'Bedtime 😴', time: '11:00 PM' }
    ]
  },
  // Social
  {
    keywords: ['friend', 'family', 'visit', 'party', 'social'],
    suggestions: [
      { title: 'Meet friends 👥', time: '6:00 PM' },
      { title: 'Family time 👨‍👩‍👧‍👦', time: '5:00 PM' }
    ]
  },
  // Creative
  {
    keywords: ['draw', 'paint', 'write', 'create', 'art'],
    suggestions: [
      { title: 'Creative time 🎨', time: '3:00 PM' },
      { title: 'Art session 🎨', time: '4:00 PM' }
    ]
  }
]

/**
 * Get suggestions based on user input
 * @param {string} input - User's typed text
 * @returns {Array} Array of suggestion objects with title and time
 */
export function getSuggestions(input) {
  if (!input || input.trim().length < 2) {
    return []
  }

  const lowerInput = input.toLowerCase().trim()
  const matchedSuggestions = []

  // Check each category
  for (const category of suggestionDatabase) {
    // Check if any keyword matches
    const hasMatch = category.keywords.some(keyword => 
      lowerInput.includes(keyword) || keyword.includes(lowerInput)
    )

    if (hasMatch) {
      // Add all suggestions from this category
      matchedSuggestions.push(...category.suggestions)
    }
  }

  // Remove duplicates and limit to 4 suggestions
  const uniqueSuggestions = []
  const seenTitles = new Set()

  for (const suggestion of matchedSuggestions) {
    if (!seenTitles.has(suggestion.title)) {
      uniqueSuggestions.push(suggestion)
      seenTitles.add(suggestion.title)
    }
    if (uniqueSuggestions.length >= 4) break
  }

  return uniqueSuggestions
}

/**
 * Get default suggestions when input is empty or very short
 * @returns {Array} Array of popular/default suggestions
 */
export function getDefaultSuggestions() {
  return [
    { title: 'Workout 💪', time: '6:00 AM' },
    { title: 'Focus session 📚', time: '9:00 AM' },
    { title: 'Walk 🚶', time: '6:00 PM' },
    { title: 'Mindfulness 🧘', time: '7:00 AM' }
  ]
}

