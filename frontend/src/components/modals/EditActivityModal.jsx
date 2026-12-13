
import { useEffect, useId, useRef, useState } from 'react'
import { updateActivity } from '../../services/tripApi.js'
import { CloseIcon } from '../icons.jsx'

function toDateInputValue(value) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 10)
}

function formFromActivity(activity) {
  return {
    title: activity?.title ?? '',
    description: activity?.description ?? '',
    date: toDateInputValue(activity?.date),
  }
}

function validateForm(values, destinationBounds) {
  const errors = {}

  if (!values.title.trim()) {
    errors.title = 'Activity title is required.'
  }

  if (!values.date) {
    errors.date = 'Activity date is required.'
  } else if (
    values.date < destinationBounds.min ||
    values.date > destinationBounds.max
  ) {
    errors.date = 'Activity date must fall within the destination stay.'
  }

  return errors
}

function EditActivityModal({
  open,
  trip,
  destination,
  activity,
  onClose,
  onUpdated,
}) {
  const [form, setForm] = useState(() => formFromActivity(activity))
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const [previousActivity, setPreviousActivity] = useState(activity)

  const titleRef = useRef(null)
  const previousFocusRef = useRef(null)
  const headingId = useId()
  const titleId = useId()
  const descriptionId = useId()
  const dateId = useId()

  if (open !== wasOpen || activity !== previousActivity) {
    setWasOpen(open)
    setPreviousActivity(activity)

    if (open) {
      setForm(formFromActivity(activity))
      setFieldErrors({})
      setSubmitError(null)
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined

    previousFocusRef.current = document.activeElement
    titleRef.current?.focus()

    return () => {
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, isSubmitting, onClose])

  if (!open) return null

  const destinationBounds = {
    min: toDateInputValue(destination.arrivalDate),
    max: toDateInputValue(destination.departureDate),
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) =>
      current[name] ? { ...current, [name]: undefined } : current,
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    const validationErrors = validateForm(form, destinationBounds)

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setSubmitError(null)
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    try {
      const updatedTrip = await updateActivity(
        trip._id ?? trip.id,
        destination._id ?? destination.id,
        activity._id ?? activity.id,
        {
          title: form.title.trim(),
          description: form.description.trim(),
          date: form.date,
        },
      )

      onUpdated(updatedTrip)
      onClose()
    } catch (error) {
      if (error?.fieldErrors) {
        setFieldErrors(error.fieldErrors)
      }

      setSubmitError(
        error?.fieldErrors
          ? 'Please fix the highlighted fields and try again.'
          : error?.message || 'Something went wrong. Please try again.',
      )

      setIsSubmitting(false)
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${headingId}-heading`}
      >
        <div className="modal__header">
          <h2 id={`${headingId}-heading`} className="modal__title">
            Edit Activity
          </h2>

          <button
            type="button"
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isSubmitting}
          >
            <CloseIcon />
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <p className="form-alert" role="alert">
              {submitError}
            </p>
          )}

          <div className="field">
            <label className="field__label" htmlFor={titleId}>
              Title <span aria-hidden="true">*</span>
            </label>

            <input
              ref={titleRef}
              id={titleId}
              name="title"
              type="text"
              className="input"
              value={form.title}
              onChange={handleChange}
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={
                fieldErrors.title ? `${titleId}-error` : undefined
              }
              required
            />

            {fieldErrors.title && (
              <p id={`${titleId}-error`} className="field__error" role="alert">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor={descriptionId}>
              Description
            </label>

            <textarea
              id={descriptionId}
              name="description"
              className="input"
              value={form.description}
              onChange={handleChange}
              rows={3}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={
                fieldErrors.description
                  ? `${descriptionId}-error`
                  : undefined
              }
            />

            {fieldErrors.description && (
              <p
                id={`${descriptionId}-error`}
                className="field__error"
                role="alert"
              >
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor={dateId}>
              Date <span aria-hidden="true">*</span>
            </label>

            <input
              id={dateId}
              name="date"
              type="date"
              className="input"
              value={form.date}
              onChange={handleChange}
              min={destinationBounds.min}
              max={destinationBounds.max}
              aria-invalid={Boolean(fieldErrors.date)}
              aria-describedby={
                fieldErrors.date ? `${dateId}-error` : undefined
              }
              required
            />

            {fieldErrors.date && (
              <p id={`${dateId}-error`} className="field__error" role="alert">
                {fieldErrors.date}
              </p>
            )}
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditActivityModal
