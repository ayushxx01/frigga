
import express from "express";
import tripRoutes from "./routes/tripRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TripNest API is running",
  });
});

app.use("/api/trips", tripRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Error handler must be LAST
app.use(errorMiddleware);

export default app;
