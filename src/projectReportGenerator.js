/**
 * Utility to generate and download clean formatted text reports for projects.
 */

export function generateProjectDetailsText(project) {
  const lineSeparator = '='.repeat(80)
  const subSeparator = '-'.repeat(80)

  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const formattedNow =
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

  const total = Number(project.TotalAmount || 0)
  const paid = Number(project.AmountPaid || 0)
  const pending = Math.max(0, total - paid)

  const isDeleted = Boolean(project.DeletedAt || project.OriginalId)
  const recordType = isDeleted
    ? `Deleted Project History (History ID #${project.Id || '-'}, Original ID #${project.OriginalId || '-'})`
    : `Active Project (Project ID #${project.Id || '-'})`

  const formatRow = (label, value) => {
    const padLabel = label.padEnd(20, ' ')
    return `${padLabel}: ${value || '-'}\n`
  }

  let content = `${lineSeparator}\n`
  content += `                         PROJECT DETAILS REPORT\n`
  content += `                        FREELANCE DESK MANAGEMENT\n`
  content += `${lineSeparator}\n`
  content += formatRow('Generated On', formattedNow)
  content += formatRow('Record Type', recordType)
  if (project.DeletedAt) {
    content += formatRow('Deleted At', project.DeletedAt)
  }

  content += `\n${subSeparator}\n`
  content += `1. PROJECT INFORMATION\n`
  content += `${subSeparator}\n`
  content += formatRow('Project Title', project.ProjectTitle)
  content += formatRow('Project Status', project.ProjectStatus)
  content += formatRow('Starting Date', project.StartingDate)
  content += formatRow('Deadline Date', project.DeadLine)

  content += `\n${subSeparator}\n`
  content += `2. CLIENT DETAILS\n`
  content += `${subSeparator}\n`
  content += formatRow('Client Name', project.ClientName)
  content += formatRow('Mobile Number', project.ClientMobile || 'Not Provided')
  content += formatRow('Email Address', project.ClientEmail || 'Not Provided')
  content += formatRow('Address', project.ClientAddress || 'Not Provided')

  content += `\n${subSeparator}\n`
  content += `3. FINANCIAL BREAKDOWN\n`
  content += `${subSeparator}\n`
  content += formatRow('Total Contract', `₹ ${total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
  content += formatRow('Amount Paid', `₹ ${paid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
  content += formatRow('Pending Amount', `₹ ${pending.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)

  content += `\n${subSeparator}\n`
  content += `4. PROJECT DESCRIPTION\n`
  content += `${subSeparator}\n`
  if (project.Description && project.Description.trim()) {
    content += `${project.Description.trim()}\n`
  } else {
    content += `No description provided for this project.\n`
  }

  content += `\n${lineSeparator}\n`
  content += `                   END OF REPORT - FREELANCE DESK\n`
  content += `${lineSeparator}\n`

  return content
}

export function downloadProjectDetailsText(project) {
  const content = generateProjectDetailsText(project)
  const safeTitle = (project.ProjectTitle || 'Project').replace(/[^a-zA-Z0-9_-]/g, '_')
  const idPart = project.Id ? `_${project.Id}` : ''
  const filename = `Project_${safeTitle}${idPart}_Details.txt`

  // BOM keeps the rupee sign intact and CRLF keeps lines tidy in Windows Notepad.
  const blob = new Blob(['\uFEFF' + content.replace(/\n/g, '\r\n')], {
    type: 'text/plain;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
