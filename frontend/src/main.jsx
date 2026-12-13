import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles/global.css'
import App from './App.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MyTrips from './pages/MyTrips.jsx'
import TripDetails from './pages/TripDetails.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Dashboard />} />
          <Route path="trips" element={<MyTrips />} />
          <Route path="trips/:tripId" element={<TripDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
