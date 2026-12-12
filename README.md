# TripNest

A simple trip planning application built with the MERN stack. TripNest allows users to create trips, organize multiple destinations within each trip, and maintain a list of activities for every destination.

The goal is to make trip planning straightforward without turning it into a complicated expense-management or travel-booking platform.

## 1. Core Features

### Trip Management
- Create, view, update and delete trips.
- Add a trip name, start date and end date.
- Set an estimated overall budget.
- Add general trip notes.
- View all created trips.

### Destination Management
- Add multiple destinations to a trip.
- Set arrival and departure dates for each destination.
- Add destination-specific notes.
- Edit or remove destinations.
- Maintain the order of destinations within a trip.

### Activity Management
- Add individual activities to a destination.
- Edit activity details.
- Delete activities.
- Add optional notes to activities.

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Request validation | Zod |
| API communication | Fetch API / Axios |

## 3. Application Structure

TripNest follows a simple parent-child data structure:

```text
Trip
│
├── Trip Details
│   ├── Name
│   ├── Start Date
│   ├── End Date
│   ├── Estimated Budget
│   └── General Notes
│
└── Destinations
    │
    ├── Destination 1
    │   ├── Name
    │   ├── Arrival Date
    │   ├── Departure Date
    │   ├── Notes
    │   └── Activities
    │       ├── Activity 1
    │       └── Activity 2
    │
    └── Destination 2
        ├── Name
        ├── Arrival Date
        ├── Departure Date
        ├── Notes
        └── Activities
```

A trip is the parent resource. Destinations belong to a trip, and activities belong to a destination.

## 4. Database Design

MongoDB will store each trip as a document. Destinations and activities will be embedded subdocuments rather than separate collections.

### Trip Schema

```js
{
  _id: ObjectId,
  name: String,
  startDate: Date,
  endDate: Date,
  estimatedBudget: Number,
  notes: String,
  destinations: [
    {
      _id: ObjectId,
      name: String,
      arrivalDate: Date,
      departureDate: Date,
      notes: String,
      order: Number,
      activities: [
        {
          _id: ObjectId,
          title: String,
          notes: String
        }
      ]
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### Why Embedded Documents?

- Destinations do not need to exist independently of a trip.
- Activities belong to a particular destination.
- Fetching a trip also retrieves its destinations and activities.
- Related data can be managed through the parent trip.
- The application does not need additional collections or complex relationships for its current requirements.

## 5. Backend Architecture

The backend will use Express.js to expose REST APIs.

Proposed folder structure:

```text
server/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Trip.js
│   ├── routes/
│   │   └── tripRoutes.js
│   ├── controllers/
│   │   └── tripController.js
│   ├── validators/
│   │   └── tripValidators.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   └── app.js
├── server.js
└── package.json
```

### Responsibilities

- **Models:** Define MongoDB document structures using Mongoose.
- **Routes:** Define API endpoints.
- **Controllers:** Handle requests, database operations and responses.
- **Validators:** Validate incoming request data using Zod.
- **Middleware:** Handle errors consistently.
- **Config:** Manage database connection configuration.

## 6. API Design

All endpoints will use the `/api` prefix.

### Trips

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/trips` | Retrieve all trips |
| POST | `/api/trips` | Create a trip |
| GET | `/api/trips/:tripId` | Retrieve a specific trip |
| PATCH | `/api/trips/:tripId` | Update trip details |
| DELETE | `/api/trips/:tripId` | Delete a trip |

### Destinations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/trips/:tripId/destinations` | Add a destination |
| PATCH | `/api/trips/:tripId/destinations/:destinationId` | Update a destination |
| DELETE | `/api/trips/:tripId/destinations/:destinationId` | Delete a destination |

### Activities

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/trips/:tripId/destinations/:destinationId/activities` | Add an activity |
| PATCH | `/api/trips/:tripId/destinations/:destinationId/activities/:activityId` | Update an activity |
| DELETE | `/api/trips/:tripId/destinations/:destinationId/activities/:activityId` | Delete an activity |

## 7. Validation Strategy

TripNest uses Zod for request validation and Mongoose for database schema enforcement.

These serve different purposes:

- **Zod:** Checks incoming request data before it reaches the controller.
- **Mongoose:** Defines the structure and data types of documents stored in MongoDB.
- **Business logic:** Checks relationships between different pieces of data.

The objective is not to unnecessarily restrict what users can enter, but to prevent invalid or inconsistent data.

### Basic Field Validation

| Field | Validation |
|---|---|
| Trip name | Required, non-empty string |
| Destination name | Required, non-empty string |
| Activity title | Required, non-empty string |
| Notes | Optional free text |
| Estimated budget | Non-negative number |
| Dates | Valid calendar dates |

Destination names are not restricted to predefined locations. Users can enter any valid non-empty name.

Date inputs will use a calendar picker in the frontend. The backend will still validate incoming dates because API requests can bypass frontend controls.

### Relationship Validation

The main validation logic concerns destination dates and ordering.

For example:

| Destination | Arrival | Departure |
|---|---|---|
| Kasol | 10 Jan | 12 Jan |
| Manali | 12 Jan | 14 Jan |
| Mandi | 14 Jan | 16 Jan |

This is a valid sequence because destinations are chronological and same-day transitions are allowed.

The backend should ensure:

1. A destination's arrival date is not after its departure date.
2. Destination dates fall within the trip's start and end dates.
3. Destinations do not overlap.
4. The destination order matches the chronological sequence.
5. Updating or removing a destination does not leave the remaining sequence inconsistent.

Dates should be handled as calendar dates consistently, avoiding timezone-related date shifts.

## 8. Frontend Design

The frontend will be built using React and Vite.

### Proposed Screens

**Dashboard**
- Display all created trips.
- Show basic trip information.
- Provide an option to create a new trip.
- Allow users to open or delete existing trips.

**Create / Edit Trip**
- Trip name.
- Start and end date using calendar inputs.
- Estimated budget.
- General notes.

**Trip Details**
- Display trip information.
- Show destinations in chronological order.
- Allow users to add, edit and remove destinations.
- Display destination dates and notes.

**Destination Details**
- Display destination information.
- Show its activities.
- Add, edit and delete individual activities.

### Destination Ordering

Destinations will be displayed according to their `order` field.

Simple up/down controls can be used to change the order. The backend must ensure that the resulting order and destination dates remain consistent.

## 9. Error Handling

The API will use consistent HTTP status codes and response structures.

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or inconsistent data |
| 404 | Resource not found |
| 500 | Internal server error |

Example error response:

```json
{
  "success": false,
  "message": "Destination dates cannot overlap."
}
```

Example success response:

```json
{
  "success": true,
  "message": "Trip created successfully",
  "data": {}
}
```

## 10. Getting Started

### Prerequisites
- Node.js
- npm
- MongoDB instance (local or MongoDB Atlas)
- Git

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd TripNest
```

Install dependencies:

```bash
cd server
npm install

cd ../client
npm install
```

### Environment Variables

Create a `.env` file in the server directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### Run the Application

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

The frontend and backend development URLs will be documented here once configured.

## 11. Testing

Testing will focus on the main user flows and backend validation.

Planned test cases:

- Create and retrieve a trip.
- Update and delete a trip.
- Add, update and delete destinations.
- Add, update and delete activities.
- Reject missing required fields.
- Reject invalid date values.
- Reject a destination whose arrival date is after its departure date.
- Reject overlapping destination dates.
- Verify that deleting a destination does not affect unrelated destinations.

## 12. Screenshots and Demo

Screenshots and a demo link will be added after implementation.

- Dashboard: TODO
- Trip details: TODO
- Destination management: TODO
- Activity management: TODO

**Live Demo:** TODO

## 13. AI-Assisted Development

The project will use the Code0 VS Code extension as part of the development workflow.

This section will document actual AI-assisted tasks performed during development.

| Task | What AI helped with | Independent verification |
|---|---|---|
| TODO | TODO | TODO |
| TODO | TODO | TODO |
| TODO | TODO | TODO |

The purpose of this section is to explain where AI assistance was useful, what was changed or improved, and what was independently understood and verified.

## 14. Future Improvements

Potential improvements outside the initial MVP:

- Authentication and multiple user accounts.
- Expense tracking.
- Map integration.
- Trip sharing.

These features are intentionally excluded from the initial implementation to keep the core application focused.

---

**TripNest** — Plan your trips, one destination at a time.
