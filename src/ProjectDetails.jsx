function ProjectDetails({ Title, Data }) {
  return (
    <div className="summary-card">
      <h2>{Title}</h2>
      <hr />
      <p>{Data}</p>
    </div>
  )
}

export default ProjectDetails
