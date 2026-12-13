import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EditTripModal from '../components/modals/EditTripModal.jsx'
import DeleteTripModal from '../components/modals/DeleteTripModal.jsx'
import AddDestinationModal from '../components/modals/AddDestinationModal.jsx'
import EditDestinationModal from '../components/modals/EditDestinationModal.jsx'
import DeleteDestinationModal from '../components/modals/DeleteDestinationModal.jsx'
import AddActivityModal from '../components/modals/AddActivityModal.jsx'
import EditActivityModal from '../components/modals/EditActivityModal.jsx'
import DeleteActivityModal from '../components/modals/DeleteActivityModal.jsx'

import {
  CalendarIcon,
  MapPinIcon,
  PlusIcon,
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
  const [isAddDestinationOpen, setIsAddDestinationOpen] = useState(false)
  const [editingDestination, setEditingDestination] = useState(null)
  const [deletingDestination, setDeletingDestination] = useState(null)
  const [deletingDestinationId, setDeletingDestinationId] = useState(null)
  const [addingActivityToDestination, setAddingActivityToDestination] = useState(null)
  const [editingActivity, setEditingActivity] = useState(null)
  const [deletingActivity, setDeletingActivity] = useState(null)
  const [deletingActivityId, setDeletingActivityId] = useState(null)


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

  function handleDestinationAdded(updatedTrip) {
    setTrip(updatedTrip)
  }

  function handleDestinationUpdated(updatedTrip) {
    setTrip(updatedTrip)
  }

  function handleDestinationDeleted(updatedTrip) {
    setTrip(updatedTrip)
    setDeletingDestinationId(null)
  }

  function handleActivityAdded(updatedTrip) {
    setTrip(updatedTrip)
  }

  function handleActivityUpdated(updatedTrip) {
    setTrip(updatedTrip)
  }

  function handleActivityDeleted(updatedTrip) {
    setTrip(updatedTrip)
    setDeletingActivityId(null)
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
  const destinations = trip.destinations ?? []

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
      </section>

      <section
        className="destinations-section"
        aria-labelledby="destinations-heading"
      >
        <div className="destinations-header">
          <h2 id="destinations-heading" className="section-title">
            Destinations
          </h2>
          <button
            type="button"
            className="btn btn--primary"
            aria-label="Add a destination"
            onClick={() => setIsAddDestinationOpen(true)}
          >
            <span className="btn__icon" aria-hidden="true">
              <PlusIcon />
            </span>
            Add Destination
          </button>
        </div>

        {destinations.length > 0 ? (
          <div className="destinations-list">
            {destinations.map((destination) => (
              
        <DestinationCard
          key={destination._id ?? destination.id}
          destination={destination}
          onEdit={setEditingDestination}
          onDelete={setDeletingDestination}
          isDeleting={
           deletingDestinationId === (destination._id ?? destination.id)
         }
           onAddActivity={setAddingActivityToDestination}
           onEditActivity={(destination, activity) =>
           setEditingActivity({ destination, activity })
      }
        onDeleteActivity={(destination, activity) =>
     setDeletingActivity({ destination, activity })
    }
  deletingActivityId={deletingActivityId}
      />

            ))}
          </div>
        ) : (
          <EmptyState
            title="No destinations yet"
            description="You haven't added any destinations to this trip yet. Add your first destination to start building the itinerary."
            icon={<MapPinIcon />}
          />
        )}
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

      <AddDestinationModal
        open={isAddDestinationOpen}
        trip={trip}
        onClose={() => setIsAddDestinationOpen(false)}
        onAdded={handleDestinationAdded}
      />

      <EditDestinationModal
        open={editingDestination !== null}
        trip={trip}
        destination={editingDestination}
        onClose={() => setEditingDestination(null)}
        onUpdated={handleDestinationUpdated}
      />

      <DeleteDestinationModal
        open={deletingDestination !== null}
        tripId={trip._id ?? trip.id}
        destination={deletingDestination}
        onClose={() => setDeletingDestination(null)}
        onDeleted={handleDestinationDeleted}
        onDeleteStart={setDeletingDestinationId}
        onDeleteEnd={() => setDeletingDestinationId(null)}
      />

               
{/* Add Activity */}
<AddActivityModal
  open={addingActivityToDestination !== null}
  trip={trip}
  destination={addingActivityToDestination}
  onClose={() => setAddingActivityToDestination(null)}
  onAdded={handleActivityAdded}
/>

{/* Edit Activity */}
<EditActivityModal
  open={editingActivity !== null}
  trip={trip}
  destination={editingActivity?.destination}
  activity={editingActivity?.activity}
  onClose={() => setEditingActivity(null)}
  onUpdated={handleActivityUpdated}
/>

{/* Delete Activity */}
<DeleteActivityModal
  open={deletingActivity !== null}
  tripId={trip?._id ?? trip?.id}
  destination={deletingActivity?.destination}
  activity={deletingActivity?.activity}
  onClose={() => setDeletingActivity(null)}
  onDeleted={handleActivityDeleted}
  onDeleteStart={setDeletingActivityId}
  onDeleteEnd={() => setDeletingActivityId(null)}
/>

    </main>
  )
}

export default TripDetails
