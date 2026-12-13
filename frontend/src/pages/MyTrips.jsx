import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState.jsx'
import TripCard from '../components/TripCard.jsx'
import CreateTripModal from '../components/modals/CreateTripModal.jsx'
import EditTripModal from '../components/modals/EditTripModal.jsx'
import DeleteTripModal from '../components/modals/DeleteTripModal.jsx'
import { PlusIcon, SuitcaseIcon } from '../components/icons.jsx'
import { getTrips } from '../services/tripApi.js'

function getTripId(trip) {
  return trip._id ?? trip.id
}

function MyTrips() {
  const [trips, setTrips] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTrip, setEditingTrip] = useState(null)
  const [deletingTrip, setDeletingTrip] = useState(null)
  const [deletingTripId, setDeletingTripId] = useState(null)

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

  function handleTripUpdated(updatedTrip) {
    setTrips((current) =>
      current.map((trip) =>
        getTripId(trip) === getTripId(updatedTrip) ? updatedTrip : trip,
      ),
    )
  }

  function handleTripDeleted(tripId) {
    setTrips((current) =>
      current.filter((trip) => getTripId(trip) !== tripId),
    )
    setDeletingTripId(null)
  }

  return (
    <main className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">My Trips</h1>
          <p className="page__subtitle">
            View, edit and delete your trips.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          aria-label="Create a new trip"
          onClick={() => setIsCreateOpen(true)}
          disabled={deletingTripId !== null}
        >
          <span className="btn__icon" aria-hidden="true">
            <PlusIcon />
          </span>
          Create Trip
        </button>
      </div>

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
            <TripCard
              key={getTripId(trip)}
              trip={trip}
              onEdit={setEditingTrip}
              onDelete={setDeletingTrip}
              isDeleting={getTripId(trip) === deletingTripId}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No trips yet"
          description="You haven't created any trips yet. Create your first trip to start planning your itinerary."
          icon={<SuitcaseIcon />}
        >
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
        </EmptyState>
      )}

      <CreateTripModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={loadTrips}
      />

      <EditTripModal
        open={editingTrip !== null}
        trip={editingTrip}
        onClose={() => setEditingTrip(null)}
        onUpdated={handleTripUpdated}
      />

      <DeleteTripModal
        open={deletingTrip !== null}
        trip={deletingTrip}
        onClose={() => setDeletingTrip(null)}
        onDeleted={handleTripDeleted}
        onDeleteStart={setDeletingTripId}
        onDeleteEnd={() => setDeletingTripId(null)}
      />
    </main>
  )
}

export default MyTrips
