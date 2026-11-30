import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import DisplayItems from './DisplayItems'
import { userProjectData } from './ProjectsData'
import { getDaysPending, isEmergencyProject } from './dateUtils'

function EmergencyProjects() {
  const { projectData, fetchProjects, serverError } = useContext(userProjectData)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('user')) {
      navigate('/')
      return
    }
    fetchProjects()
  }, [fetchProjects, navigate])

  // Not completed and fewer than 3 days left (includes overdue), most urgent first.
  // Completing a project or extending its dates removes it from this list.
  const emergencyProjects = projectData
    .filter(isEmergencyProject)
    .sort((a, b) => getDaysPending(a.DeadLine) - getDaysPending(b.DeadLine))

  return (
    <div className="page home-page">
      <Header />

      <main className="home-content">
        {serverError && <p className="message error-message">{serverError}</p>}

        <h2 className="page-heading">Emergency Projects</h2>
        <p className="page-subtext">
          Projects with less than 3 days left. Complete these first, or extend
          the dates to remove them from this list.
        </p>

        {emergencyProjects.length === 0 ? (
          <p className="empty-message">No emergency projects</p>
        ) : (
          <div className="project-grid">
            {emergencyProjects.map((project) => (
              <DisplayItems key={project.Id} {...project} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default EmergencyProjects
