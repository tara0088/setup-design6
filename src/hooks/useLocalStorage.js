import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'placement_readiness_history'

// Generate a mock history entry if none exists
const generateMockEntry = () => {
  const skills = [
    'JavaScript', 'React', 'Node.js', 'Python', 'SQL', 
    'Data Structures', 'Algorithms', 'System Design',
    'Git', 'Docker', 'AWS', 'REST APIs'
  ]
  
  const sevenDayPlan = [
    'Day 1: Review core JavaScript concepts and ES6+ features',
    'Day 2: Practice React hooks and component patterns',
    'Day 3: Solve 5 array and string algorithm problems',
    'Day 4: Study database normalization and SQL joins',
    'Day 5: Build a small full-stack project',
    'Day 6: Review system design fundamentals',
    'Day 7: Mock interview practice'
  ]
  
  const roundChecklist = [
    'Update resume with recent projects',
    'Prepare STAR format stories',
    'Research target companies',
    'Practice coding on whiteboard',
    'Prepare questions for interviewers',
    'Test audio/video for virtual interviews',
    'Review company culture and values'
  ]
  
  const questions = [
    'Explain the difference between let, const, and var',
    'What is the Virtual DOM and how does it work?',
    'Describe a challenging project you worked on',
    'How do you handle state management in React?',
    'Explain RESTful API design principles',
    'What are closures in JavaScript?',
    'How would you optimize a slow database query?',
    'Describe the event loop in JavaScript',
    'What is the difference between SQL and NoSQL?',
    'How do you ensure code quality in your projects?'
  ]
  
  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    baseReadinessScore: 65,
    readinessScore: 65,
    skills,
    skillConfidenceMap: {},
    sevenDayPlan,
    roundChecklist,
    questions
  }
}

export const useLocalStorage = () => {
  const [history, setHistory] = useState([])
  const [currentEntry, setCurrentEntry] = useState(null)

  // Load history from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setHistory(parsed)
        // Set the most recent entry as current
        if (parsed.length > 0) {
          setCurrentEntry(parsed[0])
        }
      } catch (e) {
        console.error('Failed to parse history:', e)
        createNewEntry()
      }
    } else {
      createNewEntry()
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    }
  }, [history])

  const createNewEntry = useCallback(() => {
    const newEntry = generateMockEntry()
    setHistory(prev => [newEntry, ...prev])
    setCurrentEntry(newEntry)
    return newEntry
  }, [])

  const updateEntry = useCallback((entryId, updates) => {
    setHistory(prev => {
      const updated = prev.map(entry => {
        if (entry.id === entryId) {
          const updatedEntry = { ...entry, ...updates }
          // Update current entry if it's the one being modified
          if (currentEntry?.id === entryId) {
            setCurrentEntry(updatedEntry)
          }
          return updatedEntry
        }
        return entry
      })
      return updated
    })
  }, [currentEntry])

  const selectEntry = useCallback((entryId) => {
    const entry = history.find(h => h.id === entryId)
    if (entry) {
      setCurrentEntry(entry)
    }
    return entry
  }, [history])

  const updateSkillConfidence = useCallback((entryId, skill, confidence) => {
    setHistory(prev => {
      const updated = prev.map(entry => {
        if (entry.id === entryId) {
          const newSkillConfidenceMap = {
            ...entry.skillConfidenceMap,
            [skill]: confidence
          }
          
          // Calculate new readiness score
          let scoreChange = 0
          Object.entries(newSkillConfidenceMap).forEach(([_, conf]) => {
            if (conf === 'know') scoreChange += 2
            else if (conf === 'practice') scoreChange -= 2
          })
          
          const newReadinessScore = Math.max(0, Math.min(100, entry.baseReadinessScore + scoreChange))
          
          const updatedEntry = {
            ...entry,
            skillConfidenceMap: newSkillConfidenceMap,
            readinessScore: newReadinessScore
          }
          
          if (currentEntry?.id === entryId) {
            setCurrentEntry(updatedEntry)
          }
          
          return updatedEntry
        }
        return entry
      })
      return updated
    })
  }, [currentEntry])

  return {
    history,
    currentEntry,
    createNewEntry,
    updateEntry,
    selectEntry,
    updateSkillConfidence
  }
}

export default useLocalStorage
