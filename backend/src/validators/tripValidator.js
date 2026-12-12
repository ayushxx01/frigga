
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
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  }
);
