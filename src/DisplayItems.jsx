import { useContext, useState, useEffect } from 'react'
import { FaRupeeSign } from 'react-icons/fa'
import { MdDeleteOutline, MdDownloadDone, MdHistory, MdDateRange } from 'react-icons/md'
import { CiEdit } from 'react-icons/ci'
import { userProjectData } from './ProjectsData'
import { getDaysPending } from './dateUtils'

function DisplayItems({
  ProjectTitle,
  ClientName,
  ClientMobile,
  ClientEmail,
  ClientAddress,
  TotalAmount,
  AmountPaid,
  StartingDate,
  DeadLine,
  ProjectStatus,
  Id,
}) {
  const {
    updateProjectAmount,
    updateProjectStatus,
    updateProjectDates,
    deleteProjectById,
    deleteHistoryItem,
    amountHistoryData,
  } = useContext(userProjectData)

  const [editingAmount, setEditingAmount] = useState(false)
  const [amountToAdd, setAmountToAdd] = useState('')
  const [editingStatus, setEditingStatus] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [editingDates, setEditingDates] = useState(false)
  const [newStartDate, setNewStartDate] = useState(StartingDate || '')
  const [newDeadline, setNewDeadline] = useState(DeadLine || '')

  useEffect(() => {
    setNewStartDate(StartingDate || '')
    setNewDeadline(DeadLine || '')
  }, [StartingDate, DeadLine])

  const projectHistory = (amountHistoryData || []).filter(
    (item) => Number(item.ProjectId) === Number(Id)
  )

  const currentPaid = Number(AmountPaid || 0)
  const total = Number(TotalAmount || 0)
  const remainingPending = Math.max(0, total - currentPaid)

  const daysPending = getDaysPending(DeadLine)
  const isLesserThanThree = daysPending !== null && daysPending < 3

  async function deleteProject() {
    const confirmed = window.confirm(`Are you sure you want to delete project "${ProjectTitle}"?`)
    if (!confirmed) {
      return
    }
    try {
      await deleteProjectById(Id)
    } catch (err) {
      alert(err.message || 'Failed to delete project')
    }
  }

  async function deleteProjectHistoryItem(historyId) {
    const confirmed = window.confirm('Are you sure you want to delete this amount update record?')
    if (!confirmed) return
    try {
      await deleteHistoryItem(historyId, 'amount')
    } catch (err) {
      alert(err.message || 'Failed to delete amount update record')
    }
  }

  function toggleEditingAmount() {
    setEditingAmount(!editingAmount)
    setAmountToAdd('')
  }

  async function saveAmount() {
    const toAdd = Number(amountToAdd)
    if (isNaN(toAdd) || toAdd <= 0) {
      alert('Please enter a valid amount greater than 0 to add')
      return
    }

    const newTotalPaid = currentPaid + toAdd

    if (newTotalPaid > total) {
      alert(
        `Total paid cannot exceed project contract amount of ₹${total.toLocaleString(
          'en-IN'
        )}. Maximum you can add is ₹${remainingPending.toLocaleString('en-IN')}.`
      )
      return
    }

    try {
      await updateProjectAmount(Id, newTotalPaid, toAdd)
      setAmountToAdd('')
      setEditingAmount(false)
    } catch (err) {
      alert(err.message || 'Failed to update amount')
    }
  }

  async function changeStatus(event) {
    const nextStatus = event.target.value
    try {
      await updateProjectStatus(Id, nextStatus)
      setEditingStatus(false)
    } catch (err) {
      alert(err.message || 'Failed to update status')
    }
  }

  async function saveDates() {
    if (!newDeadline) {
      alert('Please specify a valid deadline date')
      return
    }
    if (newStartDate && newDeadline < newStartDate) {
      alert('Deadline date cannot be before the start date')
      return
    }
    try {
      await updateProjectDates(Id, newStartDate, newDeadline)
      setEditingDates(false)
    } catch (err) {
      alert(err.message || 'Failed to update dates')
    }
  }

  return (
    <article className="project-card">
      <h2>{ProjectTitle}</h2>
      <hr />

      <p><strong>Client:</strong> {ClientName}</p>
      {ClientMobile && <p><strong>Mobile:</strong> {ClientMobile}</p>}
      {ClientEmail && <p><strong>Email:</strong> {ClientEmail}</p>}
      {ClientAddress && <p><strong>Address:</strong> {ClientAddress}</p>}

      <p>
        <strong>Total Amount:</strong> <FaRupeeSign /> {total.toLocaleString('en-IN')}
      </p>

      <div className="project-row">
        <p className="amount-line">
          <strong>Paid Amount:</strong> <FaRupeeSign /> {currentPaid.toLocaleString('en-IN')}
        </p>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            className="history-pill-btn"
            onClick={() => setShowHistory(!showHistory)}
            title="View Amount History for this project"
          >
            <MdHistory size={16} /> History ({projectHistory.length})
          </button>
          <button
            className="icon-button"
            onClick={toggleEditingAmount}
            title={editingAmount ? 'Close' : 'Add Amount to Paid'}
          >
            <CiEdit size={24} />
          </button>
        </div>
      </div>

      {editingAmount && (
        <div className="add-amount-container">
          <div className="edit-row">
            <span className="add-prefix">+ ₹</span>
            <input
              className="small-input add-amount-input"
              type="number"
              min="1"
              max={remainingPending}
              placeholder="Amount to add"
              value={amountToAdd}
              onChange={(event) => setAmountToAdd(event.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveAmount()
              }}
              autoFocus
            />
            <button className="icon-button save-amount-btn" onClick={saveAmount} title="Add to Paid Amount">
              <MdDownloadDone size={24} />
            </button>
            <button className="icon-button cancel-amount-btn" onClick={() => setEditingAmount(false)} title="Cancel">
              ✕
            </button>
          </div>
          {amountToAdd && Number(amountToAdd) > 0 && (
            <div className="amount-calc-preview">
              ₹{currentPaid.toLocaleString('en-IN')} + ₹{Number(amountToAdd).toLocaleString('en-IN')} ={' '}
              <strong>₹{(currentPaid + Number(amountToAdd)).toLocaleString('en-IN')}</strong>
            </div>
          )}
        </div>
      )}

      {showHistory && (
        <div className="card-history-drawer">
          <div className="card-history-header">
            <h4>Amount Update History</h4>
            <button className="icon-button close-btn" onClick={() => setShowHistory(false)}>✕</button>
          </div>
          {projectHistory.length === 0 ? (
            <p className="card-history-empty">No amount updates recorded yet for this project.</p>
          ) : (
            <div className="card-history-list">
              {projectHistory.map((item, idx) => {
                const diff = Number(item.NewAmount) - Number(item.PreviousAmount)
                return (
                  <div key={item.Id || idx} className="card-history-item">
                    <div className="card-history-meta">
                      <span className="card-history-date">{item.UpdatedAt}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={`card-history-diff ${diff >= 0 ? 'diff-pos' : 'diff-neg'}`}>
                          {diff >= 0 ? `+₹${diff.toLocaleString('en-IN')}` : `-₹${Math.abs(diff).toLocaleString('en-IN')}`}
                        </span>
                        <button
                          className="icon-button delete-history-row-btn"
                          style={{ padding: '2px' }}
                          onClick={() => deleteProjectHistoryItem(item.Id)}
                          title="Delete this history record"
                        >
                          <MdDeleteOutline size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="card-history-values">
                      <span>₹{Number(item.PreviousAmount).toLocaleString('en-IN')}</span>
                      <span className="arrow-sep">&rarr;</span>
                      <strong>₹{Number(item.NewAmount).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      <p>
        <strong>Pending Amount:</strong> <FaRupeeSign />{' '}
        {(Number(TotalAmount) - Number(AmountPaid)).toLocaleString('en-IN')}
      </p>

      {/* Dates & Extend Dates Block */}
      <div className="project-dates-block">
        <div className="dates-display-row">
          <span><strong>Start Date:</strong> {StartingDate || '-'}</span>
          <span><strong>Deadline:</strong> {DeadLine || '-'}</span>
        </div>

        <div className="project-row" style={{ marginTop: '8px' }}>
          <p className="days-pending-line" style={{ margin: 0 }}>
            <strong>Days Pending:</strong>{' '}
            <span
              className={isLesserThanThree ? 'days-pending-urgent' : 'days-pending-normal'}
              title={`Deadline: ${DeadLine}`}
            >
              {daysPending === null
                ? '-'
                : daysPending < 0
                ? `${Math.abs(daysPending)} day${Math.abs(daysPending) === 1 ? '' : 's'} overdue (${daysPending} days pending)`
                : `${daysPending} day${daysPending === 1 ? '' : 's'} pending`}
            </span>
          </p>

          <button
            className="history-pill-btn extend-dates-pill"
            onClick={() => setEditingDates(!editingDates)}
            title="Extend deadline date or update start date"
          >
            <MdDateRange size={16} /> {editingDates ? 'Close' : 'Extend Dates'}
          </button>
        </div>

        {editingDates && (
          <div className="extend-dates-box">
            <h4 style={{ margin: '0 0 10px', color: 'var(--navy)', fontSize: '0.92rem' }}>
              Extend Deadline / Update Dates
            </h4>
            <div className="extend-inputs-grid">
              <label className="date-field-label">
                <span>Start Date</span>
                <input
                  type="date"
                  className="small-input date-input"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                />
              </label>
              <label className="date-field-label">
                <span>New Deadline</span>
                <input
                  type="date"
                  className="small-input date-input"
                  min={newStartDate}
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                />
              </label>
            </div>
            <div className="extend-actions-row">
              <button className="button button-accent save-dates-btn" onClick={saveDates}>
                <MdDownloadDone size={18} /> Save Dates
              </button>
              <button
                className="button button-dark cancel-dates-btn"
                onClick={() => {
                  setNewStartDate(StartingDate || '')
                  setNewDeadline(DeadLine || '')
                  setEditingDates(false)
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <hr />

      <div className="status-row">
        <p>
          <strong>Status:</strong> {ProjectStatus}{' '}
          {ProjectStatus === 'Completed' && <MdDownloadDone className="inline-icon" />}
        </p>

        <div className="card-actions">
          {editingStatus && (
            <select
              className="small-select"
              value={ProjectStatus}
              onChange={changeStatus}
            >
              <option value="Not Started">Not Started</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          )}
          <button className="icon-button" onClick={() => setEditingStatus(!editingStatus)} title="Change Status">
            <CiEdit size={24} />
          </button>
          <button className="icon-button" onClick={deleteProject} title="Delete Project">
            <MdDeleteOutline size={26} />
          </button>
        </div>
      </div>
    </article>
  )
}

export default DisplayItems
