import { useEffect, useId, useRef, useState } from 'react'
import { updateTrip } from '../../services/tripApi.js'
import { CloseIcon } from '../icons.jsx'

function toDateInputValue(value) {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toISOString().slice(0, 10)
}

function formFromTrip(trip) {
  if (!trip) {
    return { title: '', description: '', startDate: '', endDate: '' }
  }

  return {
    title: trip.title ?? '',
    description: trip.description ?? '',
    startDate: toDateInputValue(trip.startDate),
    endDate: toDateInputValue(trip.endDate),
  }
}

function validateForm(values) {
  const errors = {}

  if (!values.title.trim()) {
    errors.title = 'Title is required.'
  }
  if (!values.startDate) {
    errors.startDate = 'Start date is required.'
  }
  if (!values.endDate) {
    errors.endDate = 'End date is required.'
  }
  if (
    values.startDate &&
    values.endDate &&
    values.endDate < values.startDate
  ) {
    errors.endDate = 'End date cannot be before start date.'
  }

  return errors
}

function EditTripModal({ open, trip, onClose, onUpdated }) {
  const [form, setForm] = useState(() => formFromTrip(trip))
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const [previousTrip, setPreviousTrip] = useState(trip)

  const titleRef = useRef(null)
  const previousFocusRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()
  const startDateId = useId()
  const endDateId = useId()

  // Repopulate the form from the trip being edited whenever the dialog
  // opens for a (possibly different) trip. Adjustment happens during
  // render, before paint.
  if (open !== wasOpen || trip !== previousTrip) {
    setWasOpen(open)
    setPreviousTrip(trip)
    if (open) {
      setForm(formFromTrip(trip))
      setFieldErrors({})
      setSubmitError(null)
      setIsSubmitting(false)
    }
  }

  // Move focus into the dialog on open and restore it on close.
  useEffect(() => {
    if (!open) {
      return undefined
    }

    previousFocusRef.current = document.activeElement
    titleRef.current?.focus()

    return () => {
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  // Close on Escape and lock body scroll while the dialog is open.
  useEffect(() => {
    if (!open) {
      return undefined
    }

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

  if (!open) {
    return null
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
    if (isSubmitting) {
      return
    }

    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setSubmitError(null)
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    try {
      const updatedTrip = await updateTrip(trip._id ?? trip.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
      })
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
    <div
      className="modal-backdrop"
      onMouseDown={handleBackdropClick}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${titleId}-heading`}
      >
        <div className="modal__header">
          <h2 id={`${titleId}-heading`} className="modal__title">
            Edit Trip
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
              placeholder="e.g. Summer in Japan"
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
              Description{' '}
              <span className="field__optional">(optional)</span>
            </label>
            <textarea
              id={descriptionId}
              name="description"
              className="input input--textarea"
              value={form.description}
              onChange={handleChange}
              placeholder="Add a short note about this trip"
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

          <div className="form__row">
            <div className="field">
              <label className="field__label" htmlFor={startDateId}>
                Start date <span aria-hidden="true">*</span>
              </label>
              <input
                id={startDateId}
                name="startDate"
                type="date"
                className="input"
                value={form.startDate}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.startDate)}
                aria-describedby={
                  fieldErrors.startDate ? `${startDateId}-error` : undefined
                }
                required
              />
              {fieldErrors.startDate && (
                <p
                  id={`${startDateId}-error`}
                  className="field__error"
                  role="alert"
                >
                  {fieldErrors.startDate}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor={endDateId}>
                End date <span aria-hidden="true">*</span>
              </label>
              <input
                id={endDateId}
                name="endDate"
                type="date"
                className="input"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || undefined}
                aria-invalid={Boolean(fieldErrors.endDate)}
                aria-describedby={
                  fieldErrors.endDate ? `${endDateId}-error` : undefined
                }
                required
              />
              {fieldErrors.endDate && (
                <p
                  id={`${endDateId}-error`}
                  className="field__error"
                  role="alert"
                >
                  {fieldErrors.endDate}
                </p>
              )}
            </div>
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

export default EditTripModal
