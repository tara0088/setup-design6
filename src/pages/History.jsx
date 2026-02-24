import { useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { Calendar, ChevronRight, BarChart3 } from 'lucide-react'

const History = () => {
  const { history, selectEntry } = useLocalStorage()
  const navigate = useNavigate()

  const handleEntryClick = (entryId) => {
    selectEntry(entryId)
    navigate('/results')
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'
    if (score >= 60) return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div className="section">
      <h1 className="section-title">Assessment History</h1>
      <p className="section-subtitle">
        View your past assessments and track your progress over time.
      </p>

      {history.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            No history yet. Complete your first assessment to see it here.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="history-item"
              onClick={() => handleEntryClick(entry.id)}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
                  <span className="history-date">{formatDate(entry.date)}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {entry.skills.slice(0, 5).map(skill => (
                    <span
                      key={skill}
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.5rem',
                        background: 'var(--bg-dark)',
                        borderRadius: '4px',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                  {entry.skills.length > 5 && (
                    <span
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.5rem',
                        color: 'var(--text-muted)'
                      }}
                    >
                      +{entry.skills.length - 5} more
                    </span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div 
                    className="history-score"
                    style={{ color: getScoreColor(entry.readinessScore) }}
                  >
                    {entry.readinessScore}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Readiness Score
                  </div>
                </div>
                <ChevronRight size={24} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: '2rem' }}>
        <h3 className="card-title">
          <BarChart3 size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Progress Overview
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-dark)', borderRadius: '8px' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary-light)' }}>
              {history.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Total Assessments
            </div>
          </div>
          {history.length > 0 && (
            <>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-dark)', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success)' }}>
                  {Math.max(...history.map(h => h.readinessScore))}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Best Score
                </div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-dark)', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--warning)' }}>
                  {Math.round(history.reduce((acc, h) => acc + h.readinessScore, 0) / history.length)}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Average Score
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default History
