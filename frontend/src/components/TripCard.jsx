import { Link } from 'react-router-dom'
import { CalendarIcon, MapPinIcon } from './icons.jsx'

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

function TripCard({ trip, onEdit, onDelete, isDeleting = false }) {
  const id = trip._id ?? trip.id
  const { title, startDate, endDate, description } = trip

  const destinationCount =
    trip.destinationCount ?? trip.destinations?.length ?? 0

  const activityCount = (trip.destinations ?? []).reduce(
    (total, destination) =>
      total + (destination.activities?.length ?? 0),
    0,
  )

  const dateRange = [formatDate(startDate), formatDate(endDate)]
    .filter(Boolean)
    .join(' – ')

  return (
    <article className="trip-card">
      <h3 className="trip-card__title">{title}</h3>

      {dateRange && (
        <p className="trip-card__dates">
          <CalendarIcon />
          <span>{dateRange}</span>
        </p>
      )}

      {description && (
        <p className="trip-card__description">{description}</p>
      )}

      <div className="trip-card__footer">
        <div className="trip-card__meta">
          <span className="trip-card__destinations">
            <MapPinIcon />
            {destinationCount}{' '}
            {destinationCount === 1 ? 'destination' : 'destinations'}
          </span>

          <span className="trip-card__activity-count">
            {activityCount}{' '}
            {activityCount === 1 ? 'activity' : 'activities'}
          </span>
        </div>

        {onEdit || onDelete ? (
          <div className="trip-card__actions">
            <Link
              className="trip-card__link"
              to={`/trips/${id}`}
              aria-label={`View trip ${title}`}
              aria-disabled={isDeleting || undefined}
              onClick={(event) => {
                if (isDeleting) {
                  event.preventDefault()
                }
              }}
            >
              View
            </Link>

            {onEdit && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                aria-label={`Edit trip ${title}`}
                onClick={() => onEdit(trip)}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting…' : 'Edit'}
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                aria-label={`Delete trip ${title}`}
                onClick={() => onDelete(trip)}
                disabled={isDeleting}
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <Link
            className="trip-card__link"
            to={`/trips/${id}`}
            aria-label={`View trip ${title}`}
          >
            View trip
          </Link>
        )}
      </div>
    </article>
  )
}

export default TripCard