import { useContext, useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FaRupeeSign } from 'react-icons/fa'
import { MdHistory, MdDeleteOutline, MdDownload } from 'react-icons/md'
import Header from './Header'
import Search from './Search'
import ProjectDetails from './ProjectDetails'
import { userProjectData } from './ProjectsData'
import { downloadProjectDetailsText } from './projectReportGenerator'

function History() {
  const {
    historyData,
    fetchHistory,
    amountHistoryData,
    fetchAmountHistory,
    deleteHistoryItem,
    clearAllHistory,
    serverError,
  } = useContext(userProjectData)

  const location = useLocation()
  const navigate = useNavigate()

  const initialTab = location.state?.tab || 'amount'
  const initialSearch = location.state?.search || ''

  const [activeTab, setActiveTab] = useState(initialTab)
  const [searchText, setSearchText] = useState(initialSearch)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      navigate('/')
      return
    }
    fetchHistory()
    fetchAmountHistory()
  }, [fetchHistory, fetchAmountHistory, navigate])

  // Deleted Projects Filtering
  const visibleDeletedHistory = (historyData || []).filter((project) => {
    const text = searchText.toLowerCase()
    const title = (project.ProjectTitle || '').toLowerCase()
    const client = (project.ClientName || '').toLowerCase()
    return title.includes(text) || client.includes(text)
  })

  // Amount History Filtering (can search by project name or client)
  const visibleAmountHistory = (amountHistoryData || []).filter((item) => {
    const text = searchText.toLowerCase()
    const title = (item.ProjectTitle || '').toLowerCase()
    const client = (item.ClientName || '').toLowerCase()
    return title.includes(text) || client.includes(text)
  })

  // Deleted metrics
  const pendingDeletedCount = visibleDeletedHistory.filter(
    (project) => project.ProjectStatus === 'Pending'
  ).length
  const completedDeletedCount = visibleDeletedHistory.filter(
    (project) => project.ProjectStatus === 'Completed'
  ).length
  const totalDeletedContract = visibleDeletedHistory.reduce(
    (total, project) => total + Number(project.TotalAmount || 0),
    0
  )
  const totalDeletedEarned = visibleDeletedHistory.reduce(
    (total, project) => total + Number(project.AmountPaid || 0),
    0
  )
  const totalDeletedPending = totalDeletedContract - totalDeletedEarned

  // Amount history metrics
  const totalAmountUpdates = visibleAmountHistory.length
  const uniqueProjectsCount = new Set(
    visibleAmountHistory.map((item) => item.ProjectId)
  ).size
  const totalNetAdded = visibleAmountHistory.reduce((sum, item) => {
    const diff = Number(item.NewAmount || 0) - Number(item.PreviousAmount || 0)
    return sum + diff
  }, 0)
  const latestUpdatedPaidSum = visibleAmountHistory.reduce(
    (sum, item) => sum + Number(item.NewAmount || 0),
    0
  )

  function getStatusClass(status) {
    if (status === 'Completed') return 'history-status-completed'
    if (status === 'Pending') return 'history-status-pending'
    return 'history-status-notstarted'
  }

  async function handleClearAll() {
    const isAmount = activeTab === 'amount'
    const currentCount = isAmount ? amountHistoryData.length : historyData.length
    if (currentCount === 0) return

    const label = isAmount ? 'Amount History' : 'Deleted Projects History'
    const confirmed = window.confirm(
      `Are you sure you want to delete ALL ${currentCount} records in ${label}? This action cannot be undone.`
    )
    if (!confirmed) return

    try {
      await clearAllHistory(activeTab)
    } catch (err) {
      alert(err.message || 'Failed to clear history')
    }
  }

  async function handleDeleteOne(id, title) {
    const isAmount = activeTab === 'amount'
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${
        isAmount ? 'amount update' : 'deleted project'
      } history record for "${title}"?`
    )
    if (!confirmed) return

    try {
      await deleteHistoryItem(id, activeTab)
    } catch (err) {
      alert(err.message || 'Failed to delete history record')
    }
  }

  const currentTabRecordsCount =
    activeTab === 'amount' ? amountHistoryData.length : historyData.length

  return (
    <div className="page home-page">
      <Header />

      <main className="home-content">
        {serverError && <p className="message error-message">{serverError}</p>}

        <div className="history-header-block">
          <div className="history-tabs-container">
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                className={`history-tab-btn ${activeTab === 'amount' ? 'active' : ''}`}
                onClick={() => setActiveTab('amount')}
              >
                <MdHistory size={20} /> Amount History ({amountHistoryData.length})
              </button>
              <button
                className={`history-tab-btn ${activeTab === 'deleted' ? 'active' : ''}`}
                onClick={() => setActiveTab('deleted')}
              >
                <MdDeleteOutline size={20} /> Deleted Projects ({historyData.length})
              </button>
            </div>

            <button
              className="button button-danger"
              onClick={handleClearAll}
              disabled={currentTabRecordsCount === 0}
              title={`Delete all ${
                activeTab === 'amount' ? 'Amount History' : 'Deleted Projects'
              } records`}
            >
              <MdDeleteOutline size={20} /> Delete Whole {activeTab === 'amount' ? 'Amount' : 'Deleted'} History
            </button>
          </div>

          <h1 className="history-page-title">
            {activeTab === 'amount'
              ? 'Project Amount Update History'
              : 'Deleted Projects History'}
          </h1>
          <p className="history-page-subtitle">
            {activeTab === 'amount'
              ? 'Every payment and amount update saved with audit history in MySQL'
              : 'All deleted project records stored in MySQL database history'}
          </p>
        </div>

        {activeTab === 'amount' ? (
          <>
            <div className="summary-grid">
              <ProjectDetails Title="Total Amount Updates" Data={totalAmountUpdates} />
              <ProjectDetails Title="Projects Updated" Data={uniqueProjectsCount} />
              <ProjectDetails
                Title="Total Net Added"
                Data={`₹ ${totalNetAdded.toLocaleString('en-IN')}`}
              />
              <ProjectDetails
                Title="Updated Paid Sum"
                Data={`₹ ${latestUpdatedPaidSum.toLocaleString('en-IN')}`}
              />
            </div>

            <div className="filter-row">
              <label className="filter-label">Search Amount History by Project Name</label>
              <Search
                value={searchText}
                onChange={setSearchText}
                placeholder="Search by project name or client..."
              />
            </div>

            {visibleAmountHistory.length === 0 ? (
              <p className="empty-message">
                {searchText
                  ? `No amount update history found matching "${searchText}"`
                  : 'No Amount Updates Recorded Yet'}
              </p>
            ) : (
              <div className="history-table-card">
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th className="col-center">#</th>
                        <th>Project Title</th>
                        <th>Client</th>
                        <th className="col-right">Total Contract</th>
                        <th className="col-right">Previous Paid</th>
                        <th className="col-right">Updated Paid</th>
                        <th className="col-center">Amount Changed</th>
                        <th className="col-right">Pending Amount</th>
                        <th className="col-center">Update Date & Time</th>
                        <th className="col-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleAmountHistory.map((item, index) => {
                        const total = Number(item.TotalAmount || 0)
                        const prev = Number(item.PreviousAmount || 0)
                        const curr = Number(item.NewAmount || 0)
                        const diff = curr - prev
                        const pending = Math.max(0, total - curr)

                        return (
                          <tr key={item.Id || index}>
                            <td className="col-center">{index + 1}</td>
                            <td className="history-project-title">
                              {item.ProjectTitle}
                            </td>
                            <td>{item.ClientName}</td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {total.toLocaleString('en-IN')}
                            </td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {prev.toLocaleString('en-IN')}
                            </td>
                            <td className="col-right highlight-paid">
                              <FaRupeeSign size={12} /> {curr.toLocaleString('en-IN')}
                            </td>
                            <td className="col-center">
                              <span
                                className={`history-diff-badge ${diff >= 0 ? 'diff-badge-positive' : 'diff-badge-negative'
                                  }`}
                              >
                                {diff >= 0
                                  ? `+₹ ${diff.toLocaleString('en-IN')}`
                                  : `-₹ ${Math.abs(diff).toLocaleString('en-IN')}`}
                              </span>
                            </td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {pending.toLocaleString('en-IN')}
                            </td>
                            <td className="col-center">{item.UpdatedAt}</td>
                            <td className="col-center">
                              <button
                                className="icon-button delete-history-row-btn"
                                onClick={() => handleDeleteOne(item.Id, item.ProjectTitle)}
                                title="Delete this record"
                              >
                                <MdDeleteOutline size={20} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td className="col-center">Total</td>
                        <td colSpan="2">{visibleAmountHistory.length} Update Record(s)</td>
                        <td colSpan="2"></td>
                        <td className="col-right">
                          <FaRupeeSign size={12} />{' '}
                          {latestUpdatedPaidSum.toLocaleString('en-IN')}
                        </td>
                        <td className="col-center">
                          <span
                            className={`history-diff-badge ${totalNetAdded >= 0
                              ? 'diff-badge-positive'
                              : 'diff-badge-negative'
                              }`}
                          >
                            {totalNetAdded >= 0
                              ? `+₹ ${totalNetAdded.toLocaleString('en-IN')}`
                              : `-₹ ${Math.abs(totalNetAdded).toLocaleString('en-IN')}`}
                          </span>
                        </td>
                        <td colSpan="3"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="summary-grid">
              <ProjectDetails Title="Total Deleted" Data={visibleDeletedHistory.length} />
              <ProjectDetails Title="Pending (when deleted)" Data={pendingDeletedCount} />
              <ProjectDetails Title="Completed (when deleted)" Data={completedDeletedCount} />
              <ProjectDetails
                Title="Earned Amount"
                Data={`₹ ${totalDeletedEarned.toLocaleString('en-IN')}`}
              />
            </div>

            <div className="filter-row">
              <label className="filter-label">Search Deleted History by Project Name</label>
              <Search
                value={searchText}
                onChange={setSearchText}
                placeholder="Search by project name or client..."
              />
            </div>

            {visibleDeletedHistory.length === 0 ? (
              <p className="empty-message">
                {searchText
                  ? `No deleted projects found matching "${searchText}"`
                  : 'No Deleted Projects in History'}
              </p>
            ) : (
              <div className="history-table-card">
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th className="col-center">#</th>
                        <th>Project Title</th>
                        <th>Client</th>
                        <th className="col-right">Total Amount</th>
                        <th className="col-right">Paid Amount</th>
                        <th className="col-right">Pending Amount</th>
                        <th className="col-center">Starting Date</th>
                        <th className="col-center">Deadline</th>
                        <th className="col-center">Status</th>
                        <th className="col-center">Deletion Date & Time</th>
                        <th>Description</th>
                        <th className="col-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleDeletedHistory.map((project, index) => {
                        const total = Number(project.TotalAmount || 0)
                        const paid = Number(project.AmountPaid || 0)
                        const pending = total - paid

                        return (
                          <tr
                            key={project.Id}
                            className="clickable-row"
                            tabIndex={0}
                            title="Click to view full project details"
                            onClick={() => navigate(`/History/${project.Id}`)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') navigate(`/History/${project.Id}`)
                            }}
                          >
                            <td className="col-center">{index + 1}</td>
                            <td className="history-project-title">
                              {project.ProjectTitle}
                            </td>
                            <td>{project.ClientName}</td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {total.toLocaleString('en-IN')}
                            </td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {paid.toLocaleString('en-IN')}
                            </td>
                            <td className="col-right">
                              <FaRupeeSign size={12} /> {pending.toLocaleString('en-IN')}
                            </td>
                            <td className="col-center">{project.StartingDate}</td>
                            <td className="col-center">{project.DeadLine}</td>
                            <td className="col-center">
                              <span
                                className={`history-status-badge ${getStatusClass(
                                  project.ProjectStatus
                                )}`}
                              >
                                {project.ProjectStatus}
                              </span>
                            </td>
                            <td className="col-center">{project.DeletedAt}</td>
                            <td className="history-desc-cell" title={project.Description}>
                              {project.Description || '-'}
                            </td>
                            <td className="col-center">
                              <button
                                className="icon-button download-history-row-btn"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  downloadProjectDetailsText(project)
                                }}
                                title="Download project details (.txt)"
                              >
                                <MdDownload size={20} />
                              </button>
                              <button
                                className="icon-button delete-history-row-btn"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteOne(project.Id, project.ProjectTitle)
                                }}
                                title="Delete this record"
                              >
                                <MdDeleteOutline size={20} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td className="col-center">Total</td>
                        <td colSpan="2">{visibleDeletedHistory.length} Deleted Project(s)</td>
                        <td className="col-right">
                          <FaRupeeSign size={12} />{' '}
                          {totalDeletedContract.toLocaleString('en-IN')}
                        </td>
                        <td className="col-right">
                          <FaRupeeSign size={12} />{' '}
                          {totalDeletedEarned.toLocaleString('en-IN')}
                        </td>
                        <td className="col-right">
                          <FaRupeeSign size={12} />{' '}
                          {totalDeletedPending.toLocaleString('en-IN')}
                        </td>
                        <td colSpan="6"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default History