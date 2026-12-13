
import Trip from "../model/trip.js";

// Helper for consistent service errors
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Create a trip
export const createTrip = async (tripData) => {
  const trip = await Trip.create(tripData);
  return trip;
};

// 2. Get all trips
export const getAllTrips = async () => {
  const trips = await Trip.find().sort({ createdAt: -1 });
  return trips;
};

// 3. Get a single trip
export const getTripById = async (tripId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  return trip;
};

// 4. Update a trip

export const updateTrip = async (tripId, updates) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  const newStartDate = updates.startDate
    ? toUTCDate(updates.startDate)
    : trip.startDate;

  const newEndDate = updates.endDate
    ? toUTCDate(updates.endDate)
    : trip.endDate;

  // Validate trip date range
  if (newEndDate < newStartDate) {
    throw createError(
      "End date cannot be before start date",
      400
    );
  }

  // Validate existing destinations
  for (const destination of trip.destinations) {
    if (
      destination.arrivalDate < newStartDate ||
      destination.departureDate > newEndDate
    ) {
      throw createError(
        "Updated trip dates must include all existing destinations",
        400
      );
    }
  }

  // Persist actual Date objects, not date strings
  const updatedData = { ...updates };

  if (updates.startDate) {
    updatedData.startDate = newStartDate;
  }

  if (updates.endDate) {
    updatedData.endDate = newEndDate;
  }

  Object.assign(trip, updatedData);

  await trip.save();

  return trip;
};


// 5. Delete a trip
export const deleteTrip = async (tripId) => {
  const trip = await Trip.findByIdAndDelete(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  return trip;
};


// Helper: convert YYYY-MM-DD strings into UTC dates
const toUTCDate = (value) => {
  if (value instanceof Date) return value;
  return new Date(`${value}T00:00:00.000Z`);
};

// Check whether two destination date ranges overlap.
// Same-day transitions are allowed.
const hasDateOverlap = (arrival, departure, otherArrival, otherDeparture) => {
  return arrival < otherDeparture && otherArrival < departure;
};

// 6. Add a destination to a trip
export const addDestination = async (tripId, destinationData) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  const arrivalDate = toUTCDate(destinationData.arrivalDate);
  const departureDate = toUTCDate(destinationData.departureDate);

  if (arrivalDate > departureDate) {
    throw createError("Arrival date cannot be after departure date", 400);
  }

  if (
    arrivalDate < trip.startDate ||
    departureDate > trip.endDate
  ) {
    throw createError(
      "Destination dates must fall within the trip dates",
      400
    );
  }

  const overlap = trip.destinations.some((destination) =>
    hasDateOverlap(
      arrivalDate,
      departureDate,
      destination.arrivalDate,
      destination.departureDate
    )
  );

  if (overlap) {
    throw createError("Destination dates overlap with an existing destination", 400);
  }

  trip.destinations.push({
  ...destinationData,
  arrivalDate,
  departureDate,
});

  // Keep destinations in chronological order
  trip.destinations.sort(
    (a, b) => a.arrivalDate - b.arrivalDate
  );

  await trip.save();

  return trip;
};

// 7. Update a destination
export const updateDestination = async (
  tripId,
  destinationId,
  updates
) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  const destination = trip.destinations.id(destinationId);

  if (!destination) {
    throw createError("Destination not found", 404);
  }

  const arrivalDate = updates.arrivalDate
    ? toUTCDate(updates.arrivalDate)
    : destination.arrivalDate;

  const departureDate = updates.departureDate
    ? toUTCDate(updates.departureDate)
    : destination.departureDate;

  if (arrivalDate > departureDate) {
    throw createError("Arrival date cannot be after departure date", 400);
  }

  if (
    arrivalDate < trip.startDate ||
    departureDate > trip.endDate
  ) {
    throw createError(
      "Destination dates must fall within the trip dates",
      400
    );
  }

  // Exclude the destination being updated from overlap checks
  const overlap = trip.destinations.some((other) => {
    if (other._id.toString() === destinationId) {
      return false;
    }

    return hasDateOverlap(
      arrivalDate,
      departureDate,
      other.arrivalDate,
      other.departureDate
    );
  });

  if (overlap) {
    throw createError("Destination dates overlap with another destination", 400);
  }

  // Ensure existing activities remain within the updated stay
for (const activity of destination.activities) {
  if (
    activity.date < arrivalDate ||
    activity.date > departureDate
  ) {
    throw createError(
      "Updated destination dates must include all existing activities",
      400
    );
  }
}

  const updatedData = { ...updates };

if (updates.arrivalDate) {
  updatedData.arrivalDate = arrivalDate;
}

if (updates.departureDate) {
  updatedData.departureDate = departureDate;
}

Object.assign(destination, updatedData);

  trip.destinations.sort(
    (a, b) => a.arrivalDate - b.arrivalDate
  );

  await trip.save();

  return trip;
};

// 8. Delete a destination
export const deleteDestination = async (tripId, destinationId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  const destination = trip.destinations.id(destinationId);

  if (!destination) {
    throw createError("Destination not found", 404);
  }

  destination.deleteOne();

  await trip.save();

  return trip;
};

// Helper: find a trip and its destination
const getTripAndDestination = async (tripId, destinationId) => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw createError("Trip not found", 404);
  }

  const destination = trip.destinations.id(destinationId);

  if (!destination) {
    throw createError("Destination not found", 404);
  }

  return { trip, destination };
};

// Check whether an activity date falls within a destination's stay
const validateActivityDate = (date, destination) => {
  const activityDate = toUTCDate(date);

  if (
    activityDate < destination.arrivalDate ||
    activityDate > destination.departureDate
  ) {
    throw createError(
      "Activity date must fall within the destination stay",
      400
    );
  }
};

// 9. Add an activity
export const addActivity = async (
  tripId,
  destinationId,
  activityData
) => {
  const { trip, destination } = await getTripAndDestination(
    tripId,
    destinationId
  );

  validateActivityDate(activityData.date, destination);

  destination.activities.push({
  ...activityData,
  date: toUTCDate(activityData.date),
});

  await trip.save();

  return trip;
};

// 10. Update an activity

export const updateActivity = async (
  tripId,
  destinationId,
  activityId,
  updates
) => {
  const { trip, destination } = await getTripAndDestination(
    tripId,
    destinationId
  );

  const activity = destination.activities.id(activityId);

  if (!activity) {
    throw createError("Activity not found", 404);
  }

  const updatedData = { ...updates };

  if (updates.date !== undefined) {
    if (!updates.date) {
      throw createError("Activity date cannot be empty", 400);
    }

    updatedData.date = toUTCDate(updates.date);
  }

  const activityDate = updatedData.date ?? activity.date;

  validateActivityDate(activityDate, destination);

  Object.assign(activity, updatedData);

  await trip.save();

  return trip;
};


// 11. Delete an activity
export const deleteActivity = async (
  tripId,
  destinationId,
  activityId
) => {
  const { trip, destination } = await getTripAndDestination(
    tripId,
    destinationId
  );

  const activity = destination.activities.id(activityId);

  if (!activity) {
    throw createError("Activity not found", 404);
  }

  activity.deleteOne();

  await trip.save();

  return trip;
};
