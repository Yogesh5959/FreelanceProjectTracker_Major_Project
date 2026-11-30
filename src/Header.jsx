import { useNavigate, useLocation } from 'react-router-dom'

function Header() {
  const navigate = useNavigate()
  const location = useLocation()

  function handleLogout() {
    const confirmed = window.confirm('Are you sure you want to log out?')
    if (confirmed) {
      localStorage.removeItem('user')
      navigate('/')
    }
  }

  const path = location.pathname.toLowerCase()
  const isHistoryPage = path === '/history' || path.startsWith('/history/')
  const isEmergencyPage = path === '/emergency'

  return (
    <header className="header">
      <h1
        className="brand"
        onClick={() => navigate('/Home')}
        style={{ cursor: 'pointer' }}
        title="Go to Dashboard"
      >
        Freelance Desk
      </h1>

      <div className="header-buttons">
        {isHistoryPage || isEmergencyPage ? (
          <button
            className="button button-dark"
            onClick={() => navigate('/Home')}
            title="Go to Active Projects"
          >
            Dashboard
          </button>
        ) : (
          <button
            className="button button-dark"
            onClick={() => navigate('/History')}
            title="Go to Deleted Projects History"
          >
            History
          </button>
        )}
        {!isEmergencyPage && (
          <button
            className="button button-dark"
            onClick={() => navigate('/Emergency')}
            title="Projects due in less than 3 days"
          >
            Emergency
          </button>
        )}
        <button className="button button-accent" onClick={() => navigate('/NewProject')}>
          New Project +
        </button>
        <button className="button button-dark" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </header>
  )
}

export default Header
