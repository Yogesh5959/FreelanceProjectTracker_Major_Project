import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import Header from './Header'
import Search from './Search'
import DisplayItems from './DisplayItems'
import ProjectDetails from './ProjectDetails'
import { userProjectData } from './ProjectsData'

function Home() {
  const { projectData, fetchProjects, serverError } = useContext(userProjectData)
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      navigate('/')
      return
    }
    fetchProjects()
  }, [fetchProjects, navigate])

  const visibleProjects = projectData.filter((project) => {
    const matchesStatus =
      statusFilter === 'All' || project.ProjectStatus === statusFilter

    const text = searchText.toLowerCase()
    const title = (project.ProjectTitle || '').toLowerCase()
    const client = (project.ClientName || '').toLowerCase()
    const matchesSearch = title.includes(text) || client.includes(text)

    return matchesStatus && matchesSearch
  })

  const pendingCount = visibleProjects.filter(
    (project) => project.ProjectStatus === 'Pending'
  ).length

  const completedCount = visibleProjects.filter(
    (project) => project.ProjectStatus === 'Completed'
  ).length

  const notStartedCount = visibleProjects.filter(
    (project) => project.ProjectStatus === 'Not Started'
  ).length

  const totalEarnedAmount = visibleProjects.reduce(
    (total, project) => total + Number(project.AmountPaid || 0),
    0
  )

  // Status breakdown data for PieChart
  const statusChartData = [
    { name: 'Completed', value: completedCount, color: '#2e7d32' },
    { name: 'Pending', value: pendingCount, color: '#e07a5f' },
    { name: 'Not Started', value: notStartedCount, color: '#223a5e' },
  ].filter((item) => item.value > 0)

  // Financial breakdown by project for BarChart (first 6 visible projects)
  const paymentChartData = visibleProjects.slice(0, 6).map((project) => {
    const total = Number(project.TotalAmount || 0)
    const paid = Number(project.AmountPaid || 0)
    const pending = Math.max(0, total - paid)
    const shortTitle =
      project.ProjectTitle.length > 12
        ? project.ProjectTitle.substring(0, 12) + '...'
        : project.ProjectTitle

    return {
      name: shortTitle,
      fullName: project.ProjectTitle,
      Paid: paid,
      Pending: pending,
    }
  })

  return (
    <div className="page home-page">
      <Header />

      <main className="home-content">
        {serverError && <p className="message error-message">{serverError}</p>}

        <div className="summary-grid">
          <ProjectDetails Title="Total Projects" Data={visibleProjects.length} />
          <ProjectDetails Title="Pending Projects" Data={pendingCount} />
          <ProjectDetails Title="Completed Projects" Data={completedCount} />
          <ProjectDetails
            Title="Earned Amount"
            Data={`₹ ${totalEarnedAmount.toLocaleString('en-IN')}`}
          />
        </div>

        {/* Recharts Analytics Section */}
        <div className="charts-grid">
          <div className="chart-card">
            <h2>Projects by Status</h2>
            <hr />
            <div className="chart-wrapper">
              {statusChartData.length === 0 ? (
                <div className="chart-empty">No projects to display in chart</div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      innerRadius={45}
                      paddingAngle={4}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} project(s)`]}
                      contentStyle={{
                        backgroundColor: '#fffdf8',
                        borderColor: '#b9a98f',
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="chart-card">
            <h2>Payment Overview (Paid vs Pending)</h2>
            <hr />
            <div className="chart-wrapper">
              {paymentChartData.length === 0 ? (
                <div className="chart-empty">No financial data to display in chart</div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={paymentChartData}
                    margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0d8cc" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#223a5e', fontSize: 11 }}
                    />
                    <YAxis tick={{ fill: '#223a5e', fontSize: 11 }} />
                    <Tooltip
                      formatter={(value) => [
                        `₹ ${Number(value).toLocaleString('en-IN')}`,
                      ]}
                      labelFormatter={(_, payload) =>
                        payload && payload[0] && payload[0].payload
                          ? payload[0].payload.fullName
                          : ''
                      }
                      contentStyle={{
                        backgroundColor: '#fffdf8',
                        borderColor: '#b9a98f',
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                    <Bar dataKey="Paid" fill="#e07a5f" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Pending" fill="#223a5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="filter-row">
          <label className="filter-label" htmlFor="status-filter">
            Filter
          </label>

          <select
            id="status-filter"
            className="select-input"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Not Started">Not Started</option>
          </select>

          <Search value={searchText} onChange={setSearchText} />
        </div>

        {visibleProjects.length === 0 ? (
          <p className="empty-message">No Projects Found</p>
        ) : (
          <div className="project-grid">
            {visibleProjects.map((project) => (
              <DisplayItems key={project.Id} {...project} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Home
