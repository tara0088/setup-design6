import { useState, useEffect, useCallback } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Download, 
  Target,
  TrendingUp,
  Calendar,
  ListTodo,
  HelpCircle,
  ArrowRight
} from 'lucide-react'

const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2000)
    return () => clearTimeout(timer)
  }, [onClose])

  return <div className="toast">{message}</div>
}

const SkillTag = ({ skill, confidence, onToggle }) => {
  return (
    <div className={`skill-tag ${confidence || 'practice'}`}>
      <span>{skill}</span>
      <div className="skill-toggle">
        <button
          className={`skill-btn know ${confidence === 'know' ? 'active' : ''}`}
          onClick={() => onToggle(skill, 'know')}
          title="I know this"
        >
          <CheckCircle2 size={12} />
        </button>
        <button
          className={`skill-btn practice ${confidence === 'practice' || !confidence ? 'active' : ''}`}
          onClick={() => onToggle(skill, 'practice')}
          title="Need practice"
        >
          <AlertCircle size={12} />
        </button>
      </div>
    </div>
  )
}

const ScoreDisplay = ({ score }) => {
  const getScoreColor = (s) => {
    if (s >= 80) return '#10b981'
    if (s >= 60) return '#f59e0b'
    return '#ef4444'
  }

  const getScoreLabel = (s) => {
    if (s >= 80) return 'Excellent'
    if (s >= 60) return 'Good'
    if (s >= 40) return 'Fair'
    return 'Needs Work'
  }

  return (
    <div className="card">
      <div className="score-container">
        <div 
          className="score-circle" 
          style={{ 
            '--score': score,
            background: `conic-gradient(${getScoreColor(score)} calc(${score} * 1%), var(--bg-card) 0)`
          }}
        >
          <span className="score-value" style={{ color: getScoreColor(score) }}>
            {score}
          </span>
        </div>
        <div className="score-label">{getScoreLabel(score)} Readiness</div>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.875rem' }}>
          Base score: {score} (updates in real-time as you mark skills)
        </p>
      </div>
    </div>
  )
}

const ExportSection = ({ entry }) => {
  const [toast, setToast] = useState(null)

  const showToast = (message) => {
    setToast(message)
  }

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} copied to clipboard!`)
    })
  }

  const copySevenDayPlan = () => {
    const text = `7-Day Preparation Plan\n\n${entry.sevenDayPlan.map((day, i) => `${i + 1}. ${day}`).join('\n')}`
    copyToClipboard(text, '7-day plan')
  }

  const copyRoundChecklist = () => {
    const text = `Interview Round Checklist\n\n${entry.roundChecklist.map((item, i) => `[ ] ${item}`).join('\n')}`
    copyToClipboard(text, 'Round checklist')
  }

  const copyQuestions = () => {
    const text = `Practice Questions\n\n${entry.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
    copyToClipboard(text, '10 questions')
  }

  const downloadAsTxt = () => {
    const weakSkills = entry.skills.filter(skill => 
      entry.skillConfidenceMap[skill] === 'practice' || !entry.skillConfidenceMap[skill]
    )

    const content = `PLACEMENT READINESS REPORT
Generated: ${new Date(entry.date).toLocaleString()}

========================================
READINESS SCORE: ${entry.readinessScore}/100
========================================

SKILLS ASSESSMENT
-----------------
${entry.skills.map(skill => {
  const confidence = entry.skillConfidenceMap[skill] || 'practice'
  const status = confidence === 'know' ? '[✓] KNOW' : '[○] PRACTICE'
  return `${status} - ${skill}`
}).join('\n')}

7-DAY PREPARATION PLAN
----------------------
${entry.sevenDayPlan.map((day, i) => `${i + 1}. ${day}`).join('\n')}

INTERVIEW ROUND CHECKLIST
-------------------------
${entry.roundChecklist.map((item, i) => `[ ] ${item}`).join('\n')}

PRACTICE QUESTIONS
------------------
${entry.questions.map((q, i) => `Q${i + 1}. ${q}`).join('\n\n')}

AREAS FOR IMPROVEMENT
---------------------
${weakSkills.length > 0 ? weakSkills.join(', ') : 'None - Great job!'}

========================================
Keep practicing and good luck!
========================================
`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-readiness-report-${new Date(entry.date).toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    showToast('Report downloaded!')
  }

  return (
    <div className="export-section">
      <h3 className="export-title">
        <Target size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        Export Tools
      </h3>
      <div className="btn-group">
        <button className="btn btn-secondary" onClick={copySevenDayPlan}>
          <Calendar size={16} />
          Copy 7-day plan
        </button>
        <button className="btn btn-secondary" onClick={copyRoundChecklist}>
          <ListTodo size={16} />
          Copy round checklist
        </button>
        <button className="btn btn-secondary" onClick={copyQuestions}>
          <HelpCircle size={16} />
          Copy 10 questions
        </button>
        <button className="btn btn-primary" onClick={downloadAsTxt}>
          <Download size={16} />
          Download as TXT
        </button>
      </div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  )
}

const ActionNextBox = ({ entry }) => {
  const getWeakSkills = () => {
    return entry.skills.filter(skill => 
      entry.skillConfidenceMap[skill] === 'practice' || !entry.skillConfidenceMap[skill]
    ).slice(0, 3)
  }

  const weakSkills = getWeakSkills()

  return (
    <div className="action-box">
      <h3 className="action-title">
        <TrendingUp size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        Action Next
      </h3>
      
      {weakSkills.length > 0 && (
        <>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
            Top skills to focus on:
          </p>
          <div className="weak-skills-list">
            {weakSkills.map(skill => (
              <span key={skill} className="weak-skill-tag">{skill}</span>
            ))}
          </div>
        </>
      )}
      
      <p className="action-suggestion">
        <ArrowRight size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
        Start Day 1 plan now. Focus on {weakSkills[0] || 'your weak areas'} first.
      </p>
    </div>
  )
}

const Results = () => {
  const { currentEntry, updateSkillConfidence } = useLocalStorage()

  const handleSkillToggle = useCallback((skill, confidence) => {
    if (currentEntry) {
      updateSkillConfidence(currentEntry.id, skill, confidence)
    }
  }, [currentEntry, updateSkillConfidence])

  if (!currentEntry) {
    return (
      <div className="container">
        <div className="card">
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading your results...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <h1 className="section-title">Your Placement Readiness Results</h1>
      <p className="section-subtitle">
        Review your assessment, mark your skill confidence, and track your progress.
      </p>

      <ScoreDisplay score={currentEntry.readinessScore} />

      <div className="card">
        <h3 className="card-title">Key Skills Extracted</h3>
        <p className="card-subtitle">
          Toggle each skill to indicate your confidence level. Your readiness score updates in real-time.
        </p>
        <div className="skills-grid">
          {currentEntry.skills.map(skill => (
            <SkillTag
              key={skill}
              skill={skill}
              confidence={currentEntry.skillConfidenceMap[skill]}
              onToggle={handleSkillToggle}
            />
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">7-Day Preparation Plan</h3>
        <div className="content-block">
          <ul>
            {currentEntry.sevenDayPlan.map((day, index) => (
              <li key={index}>{day}</li>
            ))}
          </ul>
        </div>

        <h3 className="card-title" style={{ marginTop: '1.5rem' }}>Interview Round Checklist</h3>
        <div className="content-block">
          <ul>
            {currentEntry.roundChecklist.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <h3 className="card-title" style={{ marginTop: '1.5rem' }}>Practice Questions</h3>
        <div className="content-block">
          <ul>
            {currentEntry.questions.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>
        </div>

        <ExportSection entry={currentEntry} />
      </div>

      <ActionNextBox entry={currentEntry} />
    </div>
  )
}

export default Results
