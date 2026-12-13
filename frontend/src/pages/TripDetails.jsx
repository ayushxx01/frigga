import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import EditTripModal from '../components/modals/EditTripModal.jsx'
import DeleteTripModal from '../components/modals/DeleteTripModal.jsx'
import {
  CalendarIcon,
  MapPinIcon,
  SuitcaseIcon,
} from '../components/icons.jsx'
import { getTrip } from '../services/tripApi.js'

function formatDate(value) {
  if (!value) {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function TripDetails() {
  const { tripId } = useParams()
  const navigate = useNavigate()

  const [trip, setTrip] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadTrip = useCallback(async () => {
    try {
      const data = await getTrip(tripId)
      setTrip(data)
      setLoadError(null)
    } catch (err) {
      setLoadError(err)
      setTrip(null)
    } finally {
      setIsLoading(false)
    }
  }, [tripId])

  useEffect(() => {
    let cancelled = false

    async function fetchTrip() {
      try {
        const data = await getTrip(tripId)
        if (!cancelled) {
          setTrip(data)
          setLoadError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err)
          setTrip(null)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchTrip()

    return () => {
      cancelled = true
    }
  }, [tripId])

  function handleTripUpdated(updatedTrip) {
    setTrip(updatedTrip)
  }

  function handleTripDeleted() {
    setIsDeleting(false)
    navigate('/trips')
  }

  if (isLoading) {
    return (
      <main className="page">
        <h1 className="page__title">Trip Details</h1>
        <div className="status-message" role="status">
          <p>Loading trip…</p>
        </div>
      </main>
    )
  }

  if (loadError || !trip) {
    return (
      <main className="page">
        <h1 className="page__title">Trip Details</h1>
        <div className="status-message status-message--error" role="alert">
          <h3 className="status-message__title">Couldn&rsquo;t load this trip</h3>
          <p className="status-message__text">
            {loadError?.message || 'Something went wrong while loading this trip.'}
          </p>
          <div className="trip-details__actions">
            <Link className="btn btn--secondary" to="/trips">
              Back to My Trips
            </Link>
            <button
              type="button"
              className="btn btn--primary"
              onClick={loadTrip}
              aria-label="Retry loading trip"
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    )
  }

  const dateRange = [formatDate(trip.startDate), formatDate(trip.endDate)]
    .filter(Boolean)
    .join(' – ')
  const destinationCount = trip.destinations?.length ?? 0

  return (
    <main className="page">
      <Link className="back-link" to="/trips">
        &larr; Back to My Trips
      </Link>

      <div className="page__header">
        <div>
          <h1 className="page__title">{trip.title}</h1>
          {dateRange && (
            <p className="page__subtitle trip-details__dates">
              <CalendarIcon />
              <span>{dateRange}</span>
            </p>
          )}
        </div>

        <div className="trip-details__actions">
          <button
            type="button"
            className="btn btn--secondary"
            aria-label={`Edit trip ${trip.title}`}
            onClick={() => setIsEditOpen(true)}
            disabled={isDeleting}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            aria-label={`Delete trip ${trip.title}`}
            onClick={() => setIsDeleteOpen(true)}
            disabled={isDeleting}
          >
            Delete
          </button>
        </div>
      </div>

      <section className="trip-details" aria-label="Trip information">
        {trip.description ? (
          <p className="trip-details__description">{trip.description}</p>
        ) : (
          <p className="trip-details__description trip-details__description--empty">
            No description provided.
          </p>
        )}

        <p className="trip-details__meta">
          <MapPinIcon />
          <span>
            {destinationCount}{' '}
            {destinationCount === 1 ? 'destination' : 'destinations'}
          </span>
        </p>

        <p className="trip-details__meta">
          <SuitcaseIcon />
          <span>
            {destinationCount === 0
              ? 'No destinations planned yet'
              : 'Destinations will be managed in a later step'}
          </span>
        </p>
      </section>

      <EditTripModal
        open={isEditOpen}
        trip={trip}
        onClose={() => setIsEditOpen(false)}
        onUpdated={handleTripUpdated}
      />

      <DeleteTripModal
        open={isDeleteOpen}
        trip={trip}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={handleTripDeleted}
        onDeleteStart={() => setIsDeleting(true)}
        onDeleteEnd={() => setIsDeleting(false)}
      />
    </main>
  )
}

export default TripDetails
