import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProjectsData from './ProjectsData'
import Login from './Login'
import Signup from './Signup'
import Home from './Home'
import History from './History'
import NewProject from './NewProject'
import EmergencyProjects from './EmergencyProjects'
import DeletedProjectDetails from './DeletedProjectDetails'

function App() {
  return (
    <ProjectsData>
      <BrowserRouter>
        <Routes>
          <Route path="/" target="blank_" element={<Login />} />
          <Route path="/Signup" element={<Signup />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/History" element={<History />} />
          <Route path="/History/:id" element={<DeletedProjectDetails />} />
          <Route path="/Emergency" element={<EmergencyProjects />} />
          <Route path="/NewProject" element={<NewProject />} />
        </Routes>
      </BrowserRouter>
    </ProjectsData>
  )
}

export default App
