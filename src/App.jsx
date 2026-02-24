import { Routes, Route, NavLink } from 'react-router-dom'
import Results from './pages/Results'
import History from './pages/History'
import { ClipboardCheck, History as HistoryIcon } from 'lucide-react'

function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">Placement Readiness</div>
          <nav className="nav-links">
            <NavLink to="/results" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ClipboardCheck size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Results
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <HistoryIcon size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              History
            </NavLink>
          </nav>
        </div>
      </header>
      
      <main className="container">
        <Routes>
          <Route path="/results" element={<Results />} />
          <Route path="/history" element={<History />} />
          <Route path="/" element={<Results />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
