
import { z } from "zod";

// Reusable date validation
const dateSchema = z.iso.date();

// Create trip validation
export const createTripSchema = z.object({
  title: z.string().trim().min(1, "Trip title is required"),

  description: z.string().trim().optional(),

  startDate: dateSchema,

  endDate: dateSchema,
}).refine(
  (data) => data.endDate >= data.startDate,
  {
    message: "End date cannot be before start date",
    path: ["endDate"],
  }
);

// Update trip validation

export const updateTripSchema = z.object({
  title: z.string().trim().min(1).optional(),

  description: z.string().trim().optional(),

  startDate: dateSchema.optional(),

  endDate: dateSchema.optional(),
})
.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  }
)
.refine(
  (data) =>
    !data.startDate ||
    !data.endDate ||
    data.endDate >= data.startDate,
  {
    message: "End date cannot be before start date",
    path: ["endDate"],
  }
);



// Create Destination
export const createDestinationSchema = z.object({
  name: z.string().trim().min(1, "Destination name is required"),

  country: z.string().trim().min(1, "Country is required"),

  arrivalDate: dateSchema,

  departureDate: dateSchema,
}).refine(
  (data) => data.departureDate >= data.arrivalDate,
  {
    message: "Departure date cannot be before arrival date",
    path: ["departureDate"],
  }
);

// Update Destination
export const updateDestinationSchema = z.object({
  name: z.string().trim().min(1).optional(),

  country: z.string().trim().min(1).optional(),

  arrivalDate: dateSchema.optional(),

  departureDate: dateSchema.optional(),
})
.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  }
)
.refine(
  (data) =>
    !data.arrivalDate ||
    !data.departureDate ||
    data.departureDate >= data.arrivalDate,
  {
    message: "Departure date cannot be before arrival date",
    path: ["departureDate"],
  }
);

// Create Activity
export const createActivitySchema = z.object({
  title: z.string().trim().min(1, "Activity title is required"),

  description: z.string().trim().optional(),

  date: dateSchema,
});

// Update Activity
export const updateActivitySchema = z.object({
  title: z.string().trim().min(1).optional(),

  description: z.string().trim().optional(),

  date: dateSchema.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  }
);

