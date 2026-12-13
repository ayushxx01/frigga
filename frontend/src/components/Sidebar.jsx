import { NavLink } from 'react-router-dom'
import { GridIcon, SuitcaseIcon } from './icons.jsx'

const navItems = [
  { to: '/', label: 'Dashboard', icon: <GridIcon />, end: true },
  { to: '/trips', label: 'My Trips', icon: <SuitcaseIcon /> },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark" aria-hidden="true">
          T
        </span>
        <span className="sidebar__brand-name">TripNest</span>
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `nav-link${isActive ? ' nav-link--active' : ''}`
            }
          >
            <span className="nav-link__icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
