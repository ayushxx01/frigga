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

function DestinationCard({ destination, onEdit, onDelete, isDeleting = false }) {
  const { name, country, arrivalDate, departureDate } = destination
  const dateRange = [formatDate(arrivalDate), formatDate(departureDate)]
    .filter(Boolean)
    .join(' – ')

  return (
    <article className="destination-card">
      <div className="destination-card__main">
        <h3 className="destination-card__title">{name}</h3>

        {country && (
          <p className="destination-card__meta">
            <MapPinIcon />
            <span>{country}</span>
          </p>
        )}

        {dateRange && (
          <p className="destination-card__meta">
            <CalendarIcon />
            <span>{dateRange}</span>
          </p>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="destination-card__actions">
          {onEdit && (
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              aria-label={`Edit destination ${name}`}
              onClick={() => onEdit(destination)}
              disabled={isDeleting}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              aria-label={`Delete destination ${name}`}
              onClick={() => onDelete(destination)}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
        </div>
      )}
    </article>
  )
}

export default DestinationCard
