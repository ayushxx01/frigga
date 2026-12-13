
import { Router } from "express";

import * as tripController from "../controllers/tripController.js";
import validate from "../middleware/validate.js";
import validateParams from "../middleware/validateParams.js";

import {
  createTripSchema,
  updateTripSchema,
  createDestinationSchema,
  updateDestinationSchema,
  createActivitySchema,
  updateActivitySchema,
} from "../validators/tripValidator.js";

const router = Router();

// Trip routes

router.get("/", tripController.getAllTrips);
router.post(
  "/",
  validate(createTripSchema),
  tripController.createTrip
);

router.get("/:tripId", validateParams(["tripId"]), tripController.getTripById);



router.patch("/:tripId",
  validateParams(["tripId"]),
  validate(updateTripSchema),
  tripController.updateTrip
);

router.delete("/:tripId",
  validateParams(["tripId"]),
  tripController.deleteTrip
);


// Destination routes
router.post("/:tripId/destinations",
  validateParams(["tripId"]),
  validate(createDestinationSchema),
  tripController.addDestination
);


router.patch("/:tripId/destinations/:destinationId",
  validateParams(["tripId", "destinationId"]),
  validate(updateDestinationSchema),
  tripController.updateDestination
);

router.delete("/:tripId/destinations/:destinationId",
  validateParams(["tripId", "destinationId"]),
  tripController.deleteDestination
);

// Activity routes
router.post("/:tripId/destinations/:destinationId/activities",
  validateParams(["tripId", "destinationId"]),
  validate(createActivitySchema),
  tripController.addActivity
);


router.patch("/:tripId/destinations/:destinationId/activities/:activityId",
  validateParams(["tripId", "destinationId", "activityId"]),
  validate(updateActivitySchema),
  tripController.updateActivity
);

router.delete("/:tripId/destinations/:destinationId/activities/:activityId",
  validateParams(["tripId", "destinationId", "activityId"]),
  tripController.deleteActivity
);

export default router;
