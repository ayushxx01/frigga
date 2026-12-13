import { useEffect, useId, useRef, useState } from 'react'
import { deleteTrip } from '../../services/tripApi.js'
import { CloseIcon } from '../icons.jsx'

function DeleteTripModal({
  open,
  trip,
  onClose,
  onDeleted,
  onDeleteStart,
  onDeleteEnd,
}) {
  const [submitError, setSubmitError] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const [previousTrip, setPreviousTrip] = useState(trip)

  const cancelRef = useRef(null)
  const previousFocusRef = useRef(null)
  const titleId = useId()

  // Reset state whenever the dialog opens for a (possibly different) trip.
  // Adjustment happens during render, before paint.
  if (open !== wasOpen || trip !== previousTrip) {
    setWasOpen(open)
    setPreviousTrip(trip)
    if (open) {
      setSubmitError(null)
      setIsDeleting(false)
    }
  }

  // Move focus into the dialog on open and restore it on close.
  useEffect(() => {
    if (!open) {
      return undefined
    }

    previousFocusRef.current = document.activeElement
    cancelRef.current?.focus()

    return () => {
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  // Close on Escape and lock body scroll while the dialog is open.
  // Closing is blocked while a delete request is in flight.
  useEffect(() => {
    if (!open) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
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
  }, [open, isDeleting, onClose])

  if (!open) {
    return null
  }

  async function handleDelete() {
    if (isDeleting) {
      return
    }

    const tripId = trip._id ?? trip.id
    setIsDeleting(true)
    setSubmitError(null)
    onDeleteStart?.(tripId)

    try {
      await deleteTrip(tripId)
      onDeleted(tripId)
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Something went wrong. Please try again.',
      )
      setIsDeleting(false)
      onDeleteEnd?.(tripId)
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isDeleting) {
      onClose()
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={handleBackdropClick}
    >
      <div
        className="modal modal--confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${titleId}-heading`}
        aria-describedby={`${titleId}-text`}
      >
        <div className="modal__header">
          <h2 id={`${titleId}-heading`} className="modal__title">
            Delete Trip
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isDeleting}
          >
            <CloseIcon />
          </button>
        </div>

        <p id={`${titleId}-text`} className="confirm-text">
          Are you sure you want to delete{' '}
          <strong>&ldquo;{trip.title}&rdquo;</strong>? This will permanently
          remove the trip and cannot be undone.
        </p>

        {submitError && (
          <p className="form-alert" role="alert">
            {submitError}
          </p>
        )}

        <div className="modal__footer">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteTripModal
