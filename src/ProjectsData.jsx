import { createContext, useState, useEffect, useCallback } from 'react'

export const userProjectData = createContext()

function ProjectsData({ children }) {
  const [projectData, setProjectData] = useState([])
  const [historyData, setHistoryData] = useState([])
  const [amountHistoryData, setAmountHistoryData] = useState([])
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const getCurrentUser = () => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  }

  const fetchProjects = useCallback(async () => {
    const user = getCurrentUser()
    if (!user || (!user.email && !user.id)) {
      setProjectData([])
      return
    }

    setLoading(true)
    setServerError('')
    try {
      const queryParam = user.id ? `user_id=${user.id}` : `user_email=${encodeURIComponent(user.email)}`
      const response = await fetch(`http://localhost:8080/api/projects?${queryParam}`, {
        headers: {
          'user-email': user.email || '',
          'user-id': user.id ? String(user.id) : '',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          setProjectData(data)
        }
      } else {
        setServerError('Failed to fetch projects from server')
      }
    } catch (err) {
      console.error('Error fetching projects:', err)
      setServerError('Cannot connect to database backend')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchHistory = useCallback(async () => {
    const user = getCurrentUser()
    if (!user || (!user.email && !user.id)) {
      setHistoryData([])
      return
    }

    try {
      const queryParam = user.id ? `user_id=${user.id}` : `user_email=${encodeURIComponent(user.email)}`
      const response = await fetch(`http://localhost:8080/api/history?${queryParam}`, {
        headers: {
          'user-email': user.email || '',
          'user-id': user.id ? String(user.id) : '',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          setHistoryData(data)
        }
      }
    } catch (err) {
      console.error('Error fetching history:', err)
    }
  }, [])

  const fetchAmountHistory = useCallback(async (projectId = null) => {
    const user = getCurrentUser()
    if (!user || (!user.email && !user.id)) {
      if (!projectId) setAmountHistoryData([])
      return []
    }

    try {
      const queryParam = user.id ? `user_id=${user.id}` : `user_email=${encodeURIComponent(user.email)}`
      const projectParam = projectId ? `&project_id=${projectId}` : ''
      const response = await fetch(`http://localhost:8080/api/history?type=amount&${queryParam}${projectParam}`, {
        headers: {
          'user-email': user.email || '',
          'user-id': user.id ? String(user.id) : '',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          if (!projectId) {
            setAmountHistoryData(data)
          }
          return data
        }
      }
      return []
    } catch (err) {
      console.error('Error fetching amount history:', err)
      return []
    }
  }, [])

  useEffect(() => {
    fetchProjects()
    fetchHistory()
    fetchAmountHistory()
  }, [fetchProjects, fetchHistory, fetchAmountHistory])

  const createProject = async (projectForm) => {
    const user = getCurrentUser()
    if (!user || (!user.email && !user.id)) {
      throw new Error('Please login to create a project')
    }

    const payload = {
      ...projectForm,
      user_id: user.id || 0,
      user_email: user.email || '',
    }

    const response = await fetch('http://localhost:8080/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'user-email': user.email || '',
        'user-id': user.id ? String(user.id) : '',
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to create project')
    }

    if (data.project) {
      setProjectData((prev) => [data.project, ...prev])
    } else {
      await fetchProjects()
    }
    return data
  }

  const updateProjectAmount = async (id, amountPaid, addAmount = null) => {
    const payload = { Id: id, AmountPaid: amountPaid }
    if (addAmount !== null) {
      payload.AddAmount = addAmount
    }

    const response = await fetch('http://localhost:8080/api/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to update amount')
    }

    setProjectData((prev) =>
      prev.map((p) => (p.Id === id ? { ...p, AmountPaid: amountPaid } : p))
    )
    fetchAmountHistory()
    return data
  }

  const updateProjectStatus = async (id, status) => {
    const response = await fetch('http://localhost:8080/api/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Id: id, ProjectStatus: status }),
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to update status')
    }

    setProjectData((prev) =>
      prev.map((p) => (p.Id === id ? { ...p, ProjectStatus: status } : p))
    )
    return data
  }

  const updateProjectDates = async (id, startingDate, deadline) => {
    const payload = { Id: id, StartingDate: startingDate, DeadLine: deadline }
    const response = await fetch('http://localhost:8080/api/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to update project dates')
    }

    setProjectData((prev) =>
      prev.map((p) =>
        p.Id === id
          ? {
              ...p,
              StartingDate: startingDate || p.StartingDate,
              DeadLine: deadline || p.DeadLine,
            }
          : p
      )
    )
    return data
  }

  const deleteProjectById = async (id) => {
    const response = await fetch(`http://localhost:8080/api/projects?id=${id}`, {
      method: 'DELETE',
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to delete project')
    }

    setProjectData((prev) => prev.filter((p) => p.Id !== id))
    await fetchHistory()
    return data
  }

  const deleteHistoryItem = async (id, type = 'amount') => {
    const user = getCurrentUser()
    const queryParam = user?.id ? `user_id=${user.id}` : `user_email=${encodeURIComponent(user?.email || '')}`
    const response = await fetch(
      `http://localhost:8080/api/history?type=${type}&id=${id}&${queryParam}`,
      {
        method: 'DELETE',
        headers: {
          'user-email': user?.email || '',
          'user-id': user?.id ? String(user.id) : '',
        },
      }
    )

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to delete history record')
    }

    if (type === 'amount') {
      setAmountHistoryData((prev) => prev.filter((item) => item.Id !== id))
    } else {
      setHistoryData((prev) => prev.filter((item) => item.Id !== id))
    }
    return data
  }

  const clearAllHistory = async (type = 'amount') => {
    const user = getCurrentUser()
    const queryParam = user?.id ? `user_id=${user.id}` : `user_email=${encodeURIComponent(user?.email || '')}`
    const response = await fetch(
      `http://localhost:8080/api/history?type=${type}&all=true&${queryParam}`,
      {
        method: 'DELETE',
        headers: {
          'user-email': user?.email || '',
          'user-id': user?.id ? String(user.id) : '',
        },
      }
    )

    const data = await response.json()
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to clear history')
    }

    if (type === 'amount') {
      setAmountHistoryData([])
    } else if (type === 'deleted') {
      setHistoryData([])
    } else {
      setAmountHistoryData([])
      setHistoryData([])
    }
    return data
  }

  return (
    <userProjectData.Provider
      value={{
        projectData,
        setProjectData,
        historyData,
        setHistoryData,
        amountHistoryData,
        setAmountHistoryData,
        loading,
        serverError,
        fetchProjects,
        fetchHistory,
        fetchAmountHistory,
        createProject,
        updateProjectAmount,
        updateProjectStatus,
        updateProjectDates,
        deleteProjectById,
        deleteHistoryItem,
        clearAllHistory,
        getCurrentUser,
      }}
    >
      {children}
    </userProjectData.Provider>
  )
}

export default ProjectsData
