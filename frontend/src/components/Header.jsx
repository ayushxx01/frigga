import { useLocation } from 'react-router-dom'

function getPageTitle(pathname) {
  if (pathname === '/') {
    return 'Dashboard'
  }
  if (pathname.startsWith('/trips/')) {
    return 'Trip Details'
  }
  if (pathname === '/trips' || pathname.startsWith('/trips')) {
    return 'My Trips'
  }
  return 'TripNest'
}

function Header() {
  const { pathname } = useLocation()
  const title = getPageTitle(pathname)

  return (
    <header className="header">
      <p className="header__title">{title}</p>
    </header>
  )
}

export default Header
