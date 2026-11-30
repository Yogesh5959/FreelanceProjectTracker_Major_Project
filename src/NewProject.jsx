import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { userProjectData } from './ProjectsData'

function NewProject() {
  const { createProject } = useContext(userProjectData)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    ProjectTitle: '',
    ClientName: '',
    ClientMobile: '',
    ClientEmail: '',
    ClientAddress: '',
    TotalAmount: '',
    AmountPaid: '',
    StartingDate: '',
    DeadLine: '',
    ProjectStatus: 'Not Started',
    Description: '',
  })

  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const totalAmount = Number(form.TotalAmount)
    const paidAmount = Number(form.AmountPaid)

    if (form.ProjectTitle.trim().length < 5) {
      setError('Project title should have at least 5 characters')
      return
    }

    if (form.ClientName.trim().length < 3) {
      setError('Client name should have at least 3 characters')
      return
    }

    if (form.ClientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.ClientEmail.trim())) {
      setError('Please provide a valid client email address')
      return
    }

    if (form.ClientMobile.trim() && !/^\+?[0-9\s-]{7,15}$/.test(form.ClientMobile.trim())) {
      setError('Please provide a valid mobile number (7-15 digits, may start with +)')
      return
    }

    if (totalAmount <= 0) {
      setError('Total amount must be greater than 0')
      return
    }

    if (paidAmount < 0 || paidAmount > totalAmount) {
      setError('Paid amount must be between 0 and total amount')
      return
    }

    if (form.DeadLine < form.StartingDate) {
      setError('Deadline cannot be before the starting date')
      return
    }

    try {
      await createProject({
        ProjectTitle: form.ProjectTitle.trim(),
        ClientName: form.ClientName.trim(),
        ClientMobile: form.ClientMobile.trim(),
        ClientEmail: form.ClientEmail.trim(),
        ClientAddress: form.ClientAddress.trim(),
        TotalAmount: totalAmount,
        AmountPaid: paidAmount,
        StartingDate: form.StartingDate,
        DeadLine: form.DeadLine,
        ProjectStatus: form.ProjectStatus,
        Description: form.Description.trim(),
      })
      navigate('/Home')
    } catch (err) {
      setError(err.message || 'Failed to save project to database')
    }
  }

  return (
    <div className="page new-project-page">
      <div className="new-project-header-container">
        <h1 className="new-project-title">Freelance Desk</h1>
        <p className="new-project-subtitle">Create a new freelance project with complete client & billing details</p>
      </div>

      {error && <p className="message error-message">{error}</p>}

      <form onSubmit={handleSubmit} className="project-form">
        {/* Project Core Details */}
        <div className="form-section-title">
          <h3>Project Details</h3>
          <p>Basic information about your project</p>
        </div>
        <div className="form-grid">
          <label>
            Project Title *
            <input
              className="text-input"
              required
              name="ProjectTitle"
              placeholder="e.g. E-Commerce Web Portal"
              value={form.ProjectTitle}
              onChange={handleChange}
            />
          </label>

          <label>
            Project Status
            <select
              className="select-input"
              name="ProjectStatus"
              value={form.ProjectStatus}
              onChange={handleChange}
            >
              <option value="Not Started">Not Started</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </label>
        </div>

        {/* Client Details Section */}
        <div className="form-section-title" style={{ marginTop: '24px' }}>
          <h3>Client Details</h3>
          <p>Contact information for communication & invoice records</p>
        </div>
        <div className="form-grid">
          <label>
            Client Name *
            <input
              className="text-input"
              required
              name="ClientName"
              placeholder="e.g. Rajesh Kumar"
              value={form.ClientName}
              onChange={handleChange}
            />
          </label>

          <label>
            Mobile Number
            <input
              className="text-input"
              type="tel"
              name="ClientMobile"
              placeholder="e.g. +91 9876543210"
              value={form.ClientMobile}
              onChange={handleChange}
            />
          </label>

          <label>
            Email Address
            <input
              className="text-input"
              type="email"
              name="ClientEmail"
              placeholder="e.g. client@company.com"
              value={form.ClientEmail}
              onChange={handleChange}
            />
          </label>

          <label>
            Address
            <input
              className="text-input"
              name="ClientAddress"
              placeholder="e.g. 102 MG Road, Bangalore, India"
              value={form.ClientAddress}
              onChange={handleChange}
            />
          </label>
        </div>

        {/* Financial & Schedule */}
        <div className="form-section-title" style={{ marginTop: '24px' }}>
          <h3>Budget & Timeline</h3>
          <p>Contract value, advance payment, and project milestone dates</p>
        </div>
        <div className="form-grid">
          <label>
            Total Amount (₹) *
            <input
              className="text-input"
              required
              type="number"
              min="1"
              name="TotalAmount"
              placeholder="e.g. 50000"
              value={form.TotalAmount}
              onChange={handleChange}
            />
          </label>

          <label>
            Amount Paid (₹) *
            <input
              className="text-input"
              required
              type="number"
              min="0"
              name="AmountPaid"
              placeholder="e.g. 20000"
              value={form.AmountPaid}
              onChange={handleChange}
            />
          </label>

          <label>
            Starting Date *
            <input
              className="text-input"
              required
              type="date"
              name="StartingDate"
              value={form.StartingDate}
              onChange={handleChange}
            />
          </label>

          <label>
            Deadline *
            <input
              className="text-input"
              required
              type="date"
              name="DeadLine"
              value={form.DeadLine}
              onChange={handleChange}
            />
          </label>

          <label style={{ gridColumn: 'span 2' }}>
            Description (optional)
            <textarea
              className="text-input description-input"
              name="Description"
              placeholder="Enter deliverables, scope, milestones, or any specific project notes..."
              value={form.Description}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="button button-dark"
            onClick={() => navigate('/Home')}
          >
            Cancel
          </button>
          <button type="submit" className="button button-accent">
            Create Project
          </button>
        </div>
      </form>
    </div>
  )
}

export default NewProject
