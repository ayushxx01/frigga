import { Outlet } from 'react-router-dom'
import Header from './components/Header.jsx'
import Sidebar from './components/Sidebar.jsx'

function App() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Header />
        <Outlet />
      </div>
    </div>
  )
}

export default App
