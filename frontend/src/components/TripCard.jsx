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

function TripCard({ trip }) {
  const id = trip._id ?? trip.id
  const { title, startDate, endDate, description } = trip
  const destinationCount =
    trip.destinationCount ?? trip.destinations?.length ?? 0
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
        <span className="trip-card__destinations">
          <MapPinIcon />
          {destinationCount}{' '}
          {destinationCount === 1 ? 'destination' : 'destinations'}
        </span>
        <Link
          className="trip-card__link"
          to={`/trips/${id}`}
          aria-label={`View trip ${title}`}
        >
          View trip
        </Link>
      </div>
    </article>
  )
}

export default TripCard
