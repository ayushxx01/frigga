
import { CalendarIcon, MapPinIcon } from './icons.jsx'

function formatDate(value) {
  if (!value) return ''

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function DestinationCard({
  destination,
  onEdit,
  onDelete,
  isDeleting = false,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  deletingActivityId = null,
}) {
  const {
    name,
    country,
    arrivalDate,
    departureDate,
    activities = [],
  } = destination

  const dateRange =
    arrivalDate && departureDate
      ? `${formatDate(arrivalDate)} – ${formatDate(departureDate)}`
      : ''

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

      <div className="destination-card__actions">
        <button
          type="button"
          className="destination-card__action"
          onClick={() => onEdit(destination)}
          disabled={isDeleting}
        >
          Edit
        </button>

        <button
          type="button"
          className="destination-card__action destination-card__action--danger"
          onClick={() => onDelete(destination)}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      <section className="destination-card__activities">
        <div className="destination-card__activities-header">
          <h4>Activities</h4>

          <button
            type="button"
            className="destination-card__action destination-card__action--primary"
            onClick={() => onAddActivity(destination)}
            disabled={isDeleting}
          >
            + Add activity
          </button>
        </div>

        {activities.length === 0 ? (
          <p className="destination-card__empty-activities">
            No activities added yet.
          </p>
        ) : (
          <div className="destination-card__activity-list">
            {activities.map((activity) => {
              const activityId = activity._id ?? activity.id
              const isActivityDeleting = deletingActivityId === activityId

              return (
                <div
                  className="destination-card__activity"
                  key={activityId}
                >
                  <div className="destination-card__activity-main">
                    <h5>{activity.title}</h5>

                    {activity.description && (
                      <p>{activity.description}</p>
                    )}

                    {activity.date && (
                      <span>{formatDate(activity.date)}</span>
                    )}
                  </div>

                  <div className="destination-card__activity-actions">
                    <button
                      type="button"
                      className="destination-card__action"
                      onClick={() => onEditActivity(destination, activity)}
                      disabled={isActivityDeleting || isDeleting}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="destination-card__action destination-card__action--danger"
                      onClick={() => onDeleteActivity(destination, activity)}
                      disabled={isActivityDeleting || isDeleting}
                    >
                      {isActivityDeleting ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </article>
  )
}

export default DestinationCard
