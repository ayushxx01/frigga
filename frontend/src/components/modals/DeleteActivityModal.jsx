
import { useEffect, useId, useRef, useState } from 'react'
import { deleteActivity } from '../../services/tripApi.js'
import { CloseIcon } from '../icons.jsx'

function DeleteActivityModal({
  open,
  tripId,
  destination,
  activity,
  onClose,
  onDeleted,
  onDeleteStart,
  onDeleteEnd,
}) {
  const [submitError, setSubmitError] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)
  const [previousActivity, setPreviousActivity] = useState(activity)

  const cancelRef = useRef(null)
  const previousFocusRef = useRef(null)
  const titleId = useId()
  const textId = useId()

  if (open !== wasOpen || activity !== previousActivity) {
    setWasOpen(open)
    setPreviousActivity(activity)

    if (open) {
      setSubmitError(null)
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined

    previousFocusRef.current = document.activeElement
    cancelRef.current?.focus()

    return () => {
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined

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

  if (!open) return null

  const activityId = activity._id ?? activity.id

  async function handleDelete() {
    if (isDeleting) return

    setIsDeleting(true)
    setSubmitError(null)
    onDeleteStart?.(activityId)

    try {
      const updatedTrip = await deleteActivity(
        tripId,
        destination._id ?? destination.id,
        activityId,
      )

      onDeleted(updatedTrip)
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Something went wrong. Please try again.',
      )
      setIsDeleting(false)
      onDeleteEnd?.(activityId)
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isDeleting) {
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <div
        className="modal modal--confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${titleId}-heading`}
        aria-describedby={textId}
      >
        <div className="modal__header">
          <h2 id={`${titleId}-heading`} className="modal__title">
            Delete Activity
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

        <p id={textId} className="confirm-text">
          Are you sure you want to delete{' '}
          <strong>&ldquo;{activity.title}&rdquo;</strong>? This activity will
          be permanently removed and cannot be undone.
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

export default DeleteActivityModal
