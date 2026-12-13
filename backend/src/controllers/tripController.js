
import * as tripService from "../service/tripService.js";

// 1. Create Trip
export const createTrip = async (req, res) => {
  const trip = await tripService.createTrip(req.body);

  res.status(201).json({
    success: true,
    message: "Trip created successfully",
    data: trip,
  });
};

// 2. Get all Trips
export const getAllTrips = async (req, res) => {
  const trips = await tripService.getAllTrips();

  res.status(200).json({
    success: true,
    count: trips.length,
    data: trips,
  });
};

// 3. Get Trip by ID
export const getTripById = async (req, res) => {
  const trip = await tripService.getTripById(req.params.tripId);

  res.status(200).json({
  success: true,
  message: "Trip retrieved successfully",
  data: trip,
});
};

// 4. Update Trip
export const updateTrip = async (req, res) => {
  const trip = await tripService.updateTrip(
    req.params.tripId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Trip updated successfully",
    data: trip,
  });
};

// 5. Delete Trip
export const deleteTrip = async (req, res) => {


  const trip = await tripService.deleteTrip(req.params.tripId);

res.status(200).json({
  success: true,
  message: "Trip deleted successfully",
  data: trip,
});
};

// 6. Add Destination
export const addDestination = async (req, res) => {
  const trip = await tripService.addDestination(
    req.params.tripId,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Destination added successfully",
    data: trip,
  });
};

// 7. Update Destination
export const updateDestination = async (req, res) => {
  const trip = await tripService.updateDestination(
    req.params.tripId,
    req.params.destinationId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Destination updated successfully",
    data: trip,
  });
};

// 8. Delete Destination
export const deleteDestination = async (req, res) => {
  const trip = await tripService.deleteDestination(
    req.params.tripId,
    req.params.destinationId
  );

  res.status(200).json({
    success: true,
    message: "Destination deleted successfully",
    data: trip,
  });
};

// 9. Add Activity
export const addActivity = async (req, res) => {
  const trip = await tripService.addActivity(
    req.params.tripId,
    req.params.destinationId,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Activity added successfully",
    data: trip,
  });
};

// 10. Update Activity
export const updateActivity = async (req, res) => {
  const trip = await tripService.updateActivity(
    req.params.tripId,
    req.params.destinationId,
    req.params.activityId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Activity updated successfully",
    data: trip,
  });
};

// 11. Delete Activity
export const deleteActivity = async (req, res) => {
  const trip = await tripService.deleteActivity(
    req.params.tripId,
    req.params.destinationId,
    req.params.activityId
  );

  res.status(200).json({
    success: true,
    message: "Activity deleted successfully",
    data: trip,
  });
};
