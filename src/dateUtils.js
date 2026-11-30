// Number of days from today until the deadline (negative = overdue)
export function getDaysPending(deadlineStr) {
  if (!deadlineStr) return null
  const parts = deadlineStr.split('-')
  const deadline =
    parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date(deadlineStr)
  if (isNaN(deadline.getTime())) return null

  const today = new Date()
  const d1 = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const d2 = new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate())
  return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
}

// Emergency = not completed AND fewer than 3 days left (includes overdue)
export function isEmergencyProject(project) {
  if (project.ProjectStatus === 'Completed') return false
  const days = getDaysPending(project.DeadLine)
  return days !== null && days < 3
}
