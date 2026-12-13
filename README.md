# TripNest

**A simple trip planning application built with the MERN stack.**

TripNest helps users organize trips by managing trip details, multiple destinations, and activities planned for each destination. It provides a straightforward way to structure an itinerary without adding unnecessary travel-booking or expense-management features.

## Features

### Trip Management
- Create, view, update, and delete trips.
- Add a trip title and optional description.
- Set trip start and end dates.
- View all created trips on the dashboard and My Trips page.

### Destination Management
- Add multiple destinations to a trip.
- Specify destination name and country.
- Set arrival and departure dates.
- Edit and delete destinations.
- View destinations within their parent trip.

### Activity Management
- Add activities to individual destinations.
- Specify an activity title, optional description, and date.
- Edit and delete activities.
- View activities within their respective destinations.

### Validation and Error Handling
- Validate required fields and date formats.
- Ensure destination dates fall within the parent trip.
- Prevent overlapping destination date ranges.
- Ensure activity dates fall within the destination stay.
- Handle invalid IDs and missing resources.
- Display API validation errors in the frontend.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 |
| Build tool | Vite 8 |
| Routing | React Router 7 |
| Styling | CSS |
| Backend | Node.js |
| API framework | Express 5 |
| Database | MongoDB |
| ODM | Mongoose 9 |
| Request validation | Zod 4 |
| API communication | Native Fetch API |

## Application Architecture

TripNest uses a REST API architecture with a React frontend and an Express backend.

```text
TripNest
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── modals/
│       │   └── ...
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
└── backend/
    ├── src/
    │   ├── config/
    │   ├── models/
    │   ├── routes/
    │   ├── controllers/
    │   ├── services/
    │   ├── validators/
    │   └── middleware/
    ├── server.js
    └── package.json
```

### Backend Request Flow

```text
Client Request
      |
      v
Express Routes
      |
      v
Validation Middleware
      |
      v
Controllers
      |
      v
Services
      |
      v
Mongoose Models
      |
      v
MongoDB
```

- **Routes:** Define API endpoints.
- **Validators:** Validate incoming request data using Zod.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain application logic and database operations.
- **Models:** Define MongoDB document structures using Mongoose.
- **Middleware:** Handle errors and other request-processing concerns.

## Database Design

TripNest uses a single MongoDB collection for trips. Destinations and activities are stored as embedded subdocuments within their parent trip.

```text
Trip
│
├── Trip Details
│   ├── title
│   ├── description
│   ├── startDate
│   └── endDate
│
└── Destinations[]
    │
    ├── name
    ├── country
    ├── arrivalDate
    ├── departureDate
    │
    └── Activities[]
        ├── title
        ├── description
        └── date
```

### Why Embedded Documents?

- Destinations belong to a specific trip.
- Activities belong to a specific destination.
- Related data can be retrieved with the parent trip.
- CRUD operations can be performed through the parent trip document.
- Separate collections are unnecessary for the current application scope.

## API Documentation

All API endpoints use the `/api` prefix.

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

All 11 endpoints return structured JSON responses.

## Validation Rules

Zod validates incoming request data, while Mongoose defines the database document structure. Additional business rules are enforced in the backend service layer.

### Trip Validation
- Trip title is required.
- Start and end dates must be valid.
- Trip end date cannot precede its start date.

### Destination Validation
- Destination name and country are required.
- Arrival date cannot be after departure date.
- Destination dates must fall within the parent trip dates.
- Destinations cannot have overlapping date ranges.
- Same-day transitions between destinations are allowed.

### Activity Validation
- Activity title and date are required.
- Description is optional.
- Activity date must fall within the destination's arrival and departure dates.

## Error Handling

The backend uses consistent HTTP status codes and structured JSON responses.

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request, ID, or business-rule violation |
| 404 | Resource not found |
| 500 | Internal server error |

Example error response:

```json
{
  "success": false,
  "message": "Activity date must fall within the destination stay"
}
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB instance (local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd frigga
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5059
MONGO_URI=your_mongodb_connection_string
```

Replace the MongoDB URI with your own connection string.

Do not commit `.env` or expose database credentials.

### 4. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

### 5. Run the Backend

From the `backend/` directory:

```bash
npm run dev
```

The backend starts on port `5059`.

The backend also supports:

```bash
npm start
```

### 6. Run the Frontend

From the `frontend/` directory:

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

The Vite development server proxies requests beginning with `/api` to `http://localhost:5059`.

### 7. Build and Lint the Frontend

```bash
cd frontend

npm run build
npm run lint
```

## Testing and Verification

Testing was performed incrementally during backend development and frontend integration.

### Backend Testing
- Tested all 11 API endpoints.
- Verified Trip, Destination, and Activity CRUD operations.
- Tested missing required fields and invalid request payloads.
- Tested invalid and nonexistent resource IDs.
- Checked date constraints and destination overlap rules.
- Verified database persistence using MongoDB.
- Checked parent-child relationships and deletion behaviour.

### Frontend Testing
- Manually tested trip creation, editing, viewing, and deletion.
- Tested destination and activity management.
- Checked date validation and API error handling.
- Verified that created and updated data persisted after refreshing the application.
- Ran frontend build and lint checks.

Testing was performed through HTTP requests, database verification, and manual browser testing. The project does not currently include a dedicated automated test suite.

## Known Limitations

- No user authentication or authorization.
- No multi-user access control.
- No pagination for trip listings.
- No automated unit or integration test suite.
- No travel booking, maps, or expense-management functionality.

These limitations are outside the current project scope.

## AI-Assisted Development – Code0

The Code0 VS Code extension was used as an AI development assistant throughout the project.

The following activities involved Code0 assistance:

| Development activity | How Code0 helped | Independent verification |
|---|---|---|
| Frontend generation | Assisted in generating the initial React frontend, component structure, pages, and UI. | Reviewed the generated implementation, checked feature scope, and ran build and lint checks. |
| Backend API testing | Assisted in testing endpoints after their implementation and identifying unexpected API behaviour. | Used HTTP requests and checked response status codes, payloads, and database persistence. |
| Business-rule validation | Assisted in validating Trips, Destinations, and Activities layer by layer, including date constraints and invalid requests. | Reviewed validation logic and tested valid and invalid scenarios against the backend. |
| Frontend-backend integration | Assisted in connecting frontend functionality to backend APIs in the order Trips, Destinations, and Activities. | Manually tested CRUD workflows, API error handling, and data persistence in the browser. |

Code0 was used to support development and debugging. Its generated code and suggestions were reviewed and tested before being accepted into the application.

## Screenshots and Demonstration

Screenshots of the implemented application can be added here.

Suggested screenshots:

- Dashboard
- My Trips
- Trip Details with destinations
- Activities within a destination

**Live Demo:** Not currently deployed.

## Future Improvements

Potential improvements outside the current implementation:

- User authentication and authorization.
- Multi-user trip management.
- Pagination and search.
- Automated backend and frontend tests.
- Map integration and trip sharing.

---

**TripNest — Plan your trips, one destination at a time.**