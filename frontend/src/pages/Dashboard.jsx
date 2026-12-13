import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState.jsx'
import StatCard from '../components/StatCard.jsx'
import TripCard from '../components/TripCard.jsx'
import CreateTripModal from '../components/modals/CreateTripModal.jsx'
import {
  ActivityIcon,
  MapPinIcon,
  PlusIcon,
  SuitcaseIcon,
} from '../components/icons.jsx'
import { getTrips } from '../services/tripApi.js'

function getDestinationCount(trip) {
  return trip?.destinationCount ?? trip?.destinations?.length ?? 0
}

function getActivityCount(trip) {
  return trip?.activityCount ?? trip?.activities?.length ?? 0
}

function Dashboard() {
  const [trips, setTrips] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const loadTrips = useCallback(async () => {
    try {
      const data = await getTrips()
      setTrips(data)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function fetchTrips() {
      try {
        const data = await getTrips()
        if (!cancelled) {
          setTrips(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchTrips()

    return () => {
      cancelled = true
    }
  }, [])

  const totalTrips = trips.length
  const totalDestinations = trips.reduce(
    (sum, trip) => sum + getDestinationCount(trip),
    0,
  )
  const totalActivities = trips.reduce(
    (sum, trip) => sum + getActivityCount(trip),
    0,
  )

  return (
    <main className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Dashboard</h1>
          <p className="page__subtitle">
            Manage your trips and itineraries in one place.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          aria-label="Create a new trip"
          onClick={() => setIsCreateOpen(true)}
        >
          <span className="btn__icon" aria-hidden="true">
            <PlusIcon />
          </span>
          Create Trip
        </button>
      </div>

      <section className="stats-grid" aria-label="Trip statistics">
        <StatCard
          label="Total Trips"
          value={isLoading ? '—' : totalTrips}
          icon={<SuitcaseIcon />}
        />
        <StatCard
          label="Total Destinations"
          value={isLoading ? '—' : totalDestinations}
          icon={<MapPinIcon />}
        />
        <StatCard
          label="Total Activities"
          value={isLoading ? '—' : totalActivities}
          icon={<ActivityIcon />}
        />
      </section>

      <section aria-labelledby="your-trips-heading">
        <h2 id="your-trips-heading" className="section-title">
          Your Trips
        </h2>

        {isLoading ? (
          <div className="status-message" role="status">
            <p>Loading your trips…</p>
          </div>
        ) : error ? (
          <div className="status-message status-message--error" role="alert">
            <h3 className="status-message__title">
              Couldn&rsquo;t load your trips
            </h3>
            <p className="status-message__text">
              {error.message ||
                'Something went wrong while loading your trips.'}
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={loadTrips}
              aria-label="Retry loading trips"
            >
              Retry
            </button>
          </div>
        ) : trips.length > 0 ? (
          <div className="trips-grid">
            {trips.map((trip) => (
              <TripCard key={trip._id ?? trip.id} trip={trip} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No trips yet"
            description="You haven't created any trips yet. Create your first trip to start planning your itinerary."
            icon={<SuitcaseIcon />}
          />
        )}
      </section>

      <CreateTripModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={loadTrips}
      />
    </main>
  )
}

export default Dashboard
