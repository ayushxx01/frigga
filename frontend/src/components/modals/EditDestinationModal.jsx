import { useEffect, useId, useRef, useState } from 'react'
import { updateDestination } from '../../services/tripApi.js'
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

function formFromDestination(destination) {
  if (!destination) {
    return { name: '', country: '', arrivalDate: '', departureDate: '' }
  }

  return {
    name: destination.name ?? '',
    country: destination.country ?? '',
    arrivalDate: toDateInputValue(destination.arrivalDate),
    departureDate: toDateInputValue(destination.departureDate),
  }
}

function validateForm(values, tripBounds) {
  const errors = {}

  if (!values.name.trim()) {
    errors.name = 'Destination name is required.'
  }
  if (!values.country.trim()) {
    errors.country = 'Country is required.'
  }
  if (!values.arrivalDate) {
    errors.arrivalDate = 'Arrival date is required.'
  }
  if (!values.departureDate) {
    errors.departureDate = 'Departure date is required.'
  }
  if (
    values.arrivalDate &&
    values.departureDate &&
    values.departureDate < values.arrivalDate
  ) {
    errors.departureDate = 'Departure date cannot be before arrival date.'
  }
  if (values.arrivalDate && tripBounds.min && values.arrivalDate < tripBounds.min) {
    errors.arrivalDate = 'Arrival date must be within the trip dates.'
  }
  if (
    values.departureDate &&
    tripBounds.max &&
    values.departureDate > tripBounds.max
  ) {
    errors.departureDate = 'Departure date must be within the trip dates.'
  }

  return errors
}

function EditDestinationModal({ open, trip, destination, onClose, onUpdated }) {
  const [form, setForm] = useState(() => formFromDestination(destination))
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const [previousDestination, setPreviousDestination] = useState(destination)

  const nameRef = useRef(null)
  const previousFocusRef = useRef(null)
  const headingId = useId()
  const nameId = useId()
  const countryId = useId()
  const arrivalDateId = useId()
  const departureDateId = useId()

  // Repopulate the form from the destination being edited whenever the
  // dialog opens for a (possibly different) destination. Adjustment
  // happens during render, before paint.
  if (open !== wasOpen || destination !== previousDestination) {
    setWasOpen(open)
    setPreviousDestination(destination)
    if (open) {
      setForm(formFromDestination(destination))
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
    nameRef.current?.focus()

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

  const tripBounds = {
    min: toDateInputValue(trip?.startDate),
    max: toDateInputValue(trip?.endDate),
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

    const validationErrors = validateForm(form, tripBounds)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setSubmitError(null)
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    try {
      const updatedTrip = await updateDestination(
        trip._id ?? trip.id,
        destination._id ?? destination.id,
        {
          name: form.name.trim(),
          country: form.country.trim(),
          arrivalDate: form.arrivalDate,
          departureDate: form.departureDate,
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
    <div
      className="modal-backdrop"
      onMouseDown={handleBackdropClick}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${headingId}-heading`}
      >
        <div className="modal__header">
          <h2 id={`${headingId}-heading`} className="modal__title">
            Edit Destination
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
            <label className="field__label" htmlFor={nameId}>
              Name <span aria-hidden="true">*</span>
            </label>
            <input
              ref={nameRef}
              id={nameId}
              name="name"
              type="text"
              className="input"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Kyoto"
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? `${nameId}-error` : undefined
              }
              required
            />
            {fieldErrors.name && (
              <p id={`${nameId}-error`} className="field__error" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor={countryId}>
              Country <span aria-hidden="true">*</span>
            </label>
            <input
              id={countryId}
              name="country"
              type="text"
              className="input"
              value={form.country}
              onChange={handleChange}
              placeholder="e.g. Japan"
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.country)}
              aria-describedby={
                fieldErrors.country ? `${countryId}-error` : undefined
              }
              required
            />
            {fieldErrors.country && (
              <p
                id={`${countryId}-error`}
                className="field__error"
                role="alert"
              >
                {fieldErrors.country}
              </p>
            )}
          </div>

          <div className="form__row">
            <div className="field">
              <label className="field__label" htmlFor={arrivalDateId}>
                Arrival date <span aria-hidden="true">*</span>
              </label>
              <input
                id={arrivalDateId}
                name="arrivalDate"
                type="date"
                className="input"
                value={form.arrivalDate}
                onChange={handleChange}
                min={tripBounds.min || undefined}
                max={tripBounds.max || undefined}
                aria-invalid={Boolean(fieldErrors.arrivalDate)}
                aria-describedby={
                  fieldErrors.arrivalDate
                    ? `${arrivalDateId}-error`
                    : undefined
                }
                required
              />
              {fieldErrors.arrivalDate && (
                <p
                  id={`${arrivalDateId}-error`}
                  className="field__error"
                  role="alert"
                >
                  {fieldErrors.arrivalDate}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor={departureDateId}>
                Departure date <span aria-hidden="true">*</span>
              </label>
              <input
                id={departureDateId}
                name="departureDate"
                type="date"
                className="input"
                value={form.departureDate}
                onChange={handleChange}
                min={form.arrivalDate || tripBounds.min || undefined}
                max={tripBounds.max || undefined}
                aria-invalid={Boolean(fieldErrors.departureDate)}
                aria-describedby={
                  fieldErrors.departureDate
                    ? `${departureDateId}-error`
                    : undefined
                }
                required
              />
              {fieldErrors.departureDate && (
                <p
                  id={`${departureDateId}-error`}
                  className="field__error"
                  role="alert"
                >
                  {fieldErrors.departureDate}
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

export default EditDestinationModal
