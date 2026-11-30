import { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MdArrowBack, MdDownload, MdPerson, MdPhone, MdEmail, MdLocationOn } from 'react-icons/md'
import Header from './Header'
import { userProjectData } from './ProjectsData'
import { downloadProjectDetailsText } from './projectReportGenerator'

function formatMoney(value) {
  return `₹ ${Number(value || 0).toLocaleString('en-IN')}`
}

function getStatusClass(status) {
  if (status === 'Completed') return 'history-status-completed'
  if (status === 'Pending') return 'history-status-pending'
  return 'history-status-notstarted'
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-label">
        {icon}
        {label}
      </span>
      <span className="detail-value">{value || 'Not provided'}</span>
    </div>
  )
}

function DeletedProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { historyData, fetchHistory } = useContext(userProjectData)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('user')) {
      navigate('/')
      return
    }
    // Refresh so the page also works after a browser reload or a direct link.
    fetchHistory().finally(() => setLoaded(true))
  }, [fetchHistory, navigate])

  const project = (historyData || []).find((item) => String(item.Id) === String(id))

  function goBack() {
    navigate('/History', { state: { tab: 'deleted' } })
  }

  if (!project) {
    return (
      <div className="page home-page">
        <Header />
        <main className="home-content">
          <button className="button button-dark" onClick={goBack}>
            <MdArrowBack size={18} /> Back to Deleted Projects
          </button>
          <p className="empty-message">
            {loaded ? 'This deleted project could not be found.' : 'Loading project details...'}
          </p>
        </main>
      </div>
    )
  }

  const total = Number(project.TotalAmount || 0)
  const paid = Number(project.AmountPaid || 0)
  const pending = Math.max(0, total - paid)

  return (
    <div className="page home-page">
      <Header />

      <main className="home-content">
        <div className="details-toolbar">
          <button className="button button-dark" onClick={goBack}>
            <MdArrowBack size={18} /> Back to Deleted Projects
          </button>
          <button
            className="button button-accent"
            onClick={() => downloadProjectDetailsText(project)}
            title="Download complete project details as a text file"
          >
            <MdDownload size={18} /> Download Details (.txt)
          </button>
        </div>

        <div className="details-hero">
          <div>
            <h1 className="details-title">{project.ProjectTitle}</h1>
            <p className="details-subtitle">Deleted on {project.DeletedAt || '-'}</p>
          </div>
          <span className={`history-status-badge ${getStatusClass(project.ProjectStatus)}`}>
            {project.ProjectStatus}
          </span>
        </div>

        <div className="details-grid">
          <section className="details-card">
            <h2>Project Information</h2>
            <hr />
            <DetailRow label="Project Name" value={project.ProjectTitle} />
            <DetailRow label="Status" value={project.ProjectStatus} />
            <DetailRow label="Starting Date" value={project.StartingDate} />
            <DetailRow label="Deadline" value={project.DeadLine} />
          </section>

          <section className="details-card">
            <h2>Client Details</h2>
            <hr />
            <DetailRow icon={<MdPerson size={16} />} label="Name" value={project.ClientName} />
            <DetailRow icon={<MdPhone size={16} />} label="Mobile" value={project.ClientMobile} />
            <DetailRow icon={<MdEmail size={16} />} label="Email" value={project.ClientEmail} />
            <DetailRow icon={<MdLocationOn size={16} />} label="Address" value={project.ClientAddress} />
          </section>

          <section className="details-card">
            <h2>Financial Summary</h2>
            <hr />
            <DetailRow label="Total Contract" value={formatMoney(total)} />
            <DetailRow label="Amount Paid" value={formatMoney(paid)} />
            <DetailRow label="Pending Amount" value={formatMoney(pending)} />
          </section>

          <section className="details-card details-card-wide">
            <h2>Description</h2>
            <hr />
            <p className="details-description">
              {project.Description && project.Description.trim()
                ? project.Description
                : 'No description provided for this project.'}
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

export default DeletedProjectDetails
