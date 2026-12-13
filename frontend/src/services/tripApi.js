const API_BASE_URL = '/api'

/**
 * Error thrown when the trips API request fails.
 * `fieldErrors` maps field name -> message when the backend returns
 * per-field validation errors.
 */
export class TripApiError extends Error {
  constructor(message, { status, fieldErrors } = {}) {
    super(message)
    this.name = 'TripApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function buildFieldErrors(errors) {
  if (!Array.isArray(errors)) {
    return undefined
  }

  const fieldErrors = {}
  for (const error of errors) {
    if (error && typeof error.field === 'string' && error.field) {
      const message = error.message ?? 'Invalid value'
      fieldErrors[error.field] = fieldErrors[error.field]
        ? `${fieldErrors[error.field]} ${message}`
        : message
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined
}

async function requestTrips(path, options, isValidData) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options)
  } catch {
    throw new TripApiError(
      'Could not reach the server. Please check that the backend is running and try again.',
    )
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message =
      (payload && typeof payload.message === 'string' && payload.message) ||
      `Request failed (${response.status}). Please try again.`
    throw new TripApiError(message, {
      status: response.status,
      fieldErrors: buildFieldErrors(payload?.errors),
    })
  }

  // The backend returns `data` as an array for GET /api/trips but as a
  // single trip object for the other endpoints, so each endpoint
  // validates its own expected shape here.
  if (!payload || payload.success !== true || !isValidData(payload.data)) {
    throw new TripApiError('Unexpected response from the server.')
  }

  return payload.data
}

function isTripObject(data) {
  return data !== null && typeof data === 'object' && !Array.isArray(data)
}

/** Fetch all trips. Resolves to the trips array from the API. */
export function getTrips() {
  return requestTrips(
    '/trips',
    { headers: { Accept: 'application/json' } },
    (data) => Array.isArray(data),
  )
}

/** Create a trip. Resolves to the created trip object. */
export function createTrip(tripData) {
  return requestTrips(
    '/trips',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(tripData),
    },
    isTripObject,
  )
}

/** Fetch a single trip by id. Resolves to the trip object. */
export function getTrip(tripId) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}`,
    { headers: { Accept: 'application/json' } },
    isTripObject,
  )
}

/** Update a trip. Resolves to the updated trip object. */
export function updateTrip(tripId, tripData) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(tripData),
    },
    isTripObject,
  )
}

/** Delete a trip. Resolves to the deleted trip object. */
export function deleteTrip(tripId) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}`,
    {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    },
    isTripObject,
  )
}

/**
 * Add a destination to a trip. The backend returns the full updated
 * parent trip, so this resolves to that trip object.
 */
export function addDestination(tripId, destinationData) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(destinationData),
    },
    isTripObject,
  )
}

/**
 * Update a destination on a trip. Resolves to the full updated parent
 * trip object.
 */
export function updateDestination(tripId, destinationId, destinationData) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations/${encodeURIComponent(destinationId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(destinationData),
    },
    isTripObject,
  )
}

/**
 * Delete a destination from a trip. Resolves to the full updated parent
 * trip object (without the deleted destination).
 */
export function deleteDestination(tripId, destinationId) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations/${encodeURIComponent(destinationId)}`,
    {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    },
    isTripObject,
  )
}


/**
 * Add an activity to a destination.
 * Resolves to the full updated parent trip object.
 */
export function addActivity(tripId, destinationId, activityData) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations/${encodeURIComponent(destinationId)}/activities`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(activityData),
    },
    isTripObject,
  )
}

/**
 * Update an activity within a destination.
 * Resolves to the full updated parent trip object.
 */
export function updateActivity(
  tripId,
  destinationId,
  activityId,
  activityData,
) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations/${encodeURIComponent(destinationId)}/activities/${encodeURIComponent(activityId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(activityData),
    },
    isTripObject,
  )
}

/**
 * Delete an activity from a destination.
 * Resolves to the full updated parent trip object.
 */
export function deleteActivity(tripId, destinationId, activityId) {
  return requestTrips(
    `/trips/${encodeURIComponent(tripId)}/destinations/${encodeURIComponent(destinationId)}/activities/${encodeURIComponent(activityId)}`,
    {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    },
    isTripObject,
  )
}

