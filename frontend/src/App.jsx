import { Outlet } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'

function App() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Outlet />
      </div>
    </div>
  )
}

export default App