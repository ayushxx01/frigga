# TripNest

**A simple trip planning application built with the MERN stack.**

TripNest helps users organize trips by managing trip details, multiple destinations, and activities planned for each destination. It provides a straightforward way to structure an itinerary without adding unnecessary travel-booking or expense-management features.

## Screenshots and Demonstration

### My Trips

View and manage all trips with their respective destination and activity counts.

![My Trips](docs/screenshots/landing_page.png)

### Trip Details

Manage destinations and their associated activities within a trip.

![Trip Details](docs/screenshots/trip_content.png)

### Video Walkthrough

The video demonstrates the application's core workflows,
including trip, destination, and activity management,
along with validation and error handling.

- [Watch the walkthrough on Loom](https://www.loom.com/share/47e74ad8b4ed4ebeb2a0f4c319944ce8)
- [Download the walkthrough video (MP4)](docs/walkthrough/walkthrough.mp4?raw=true)

## Features

### Trip Management

- Create, view, update, and delete trips.
- Add a trip title and optional description.
- Set trip start and end dates.
- View all created trips on the My Trips page.
- View destination and activity counts for each trip.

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
| --- | --- |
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

## Getting Started

### Prerequisites

- Node.js 22.12 or later and npm
- MongoDB instance (local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ayushxx01/frigga.git
cd frigga
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

From the `backend/` directory, create a `.env` file using the provided example:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
PORT=5059
MONGO_URI=your_mongodb_connection_string
```

Replace the MongoDB URI with your own connection string.

Do not commit `.env` or expose database credentials.

### 4. Run the Backend

From the `backend/` directory:

```bash
npm run dev
```

The backend starts on port `5059`.

The backend also supports:

```bash
npm start
```

### 5. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

### 6. Run the Frontend

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

The Vite development server proxies requests beginning with `/api` to `http://localhost:5059`.

Both the frontend and backend must be running for the application to function.

### 7. Build and Lint the Frontend

From the `frontend/` directory:

```bash
npm run build
npm run lint
```

## Application Architecture

TripNest uses a REST API architecture with a React frontend and an Express backend.

### Project Structure

```text
frigga/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── modals/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── model/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── service/
│   │   ├── validators/
│   │   └── middleware/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   │   ├── landing_page.png
│   │   └── trip_content.png
│   └── walkthrough/
│       └── walkthrough.mp4
│
├── DEVELOPMENT_NOTES.md
└── README.md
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

### Frontend Routes

| Route | Description |
| --- | --- |
| `/` | Redirects to My Trips |
| `/trips` | Displays all trips |
| `/trips/:tripId` | Displays trip details, destinations, and activities |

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
| --- | --- | --- |
| GET | `/api/trips` | Retrieve all trips |
| POST | `/api/trips` | Create a trip |
| GET | `/api/trips/:tripId` | Retrieve a specific trip |
| PATCH | `/api/trips/:tripId` | Update trip details |
| DELETE | `/api/trips/:tripId` | Delete a trip |

### Destinations

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/trips/:tripId/destinations` | Add a destination |
| PATCH | `/api/trips/:tripId/destinations/:destinationId` | Update a destination |
| DELETE | `/api/trips/:tripId/destinations/:destinationId` | Delete a destination |

### Activities

| Method | Endpoint | Description |
| --- | --- | --- |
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
| --- | --- |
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

Testing was performed through HTTP requests, database verification, and manual browser testing.

The project does not currently include a dedicated automated test suite.

## AI-Assisted Development – Code0

The Code0 VS Code extension was used as an AI development assistant throughout the project.

The following four development activities involved Code0 assistance:

| Development Activity | How Code0 Helped | Independent Verification | Outcome |
| --- | --- | --- | --- |
| Frontend generation | Assisted in generating the initial React frontend, component structure, pages, and UI. | Reviewed the generated implementation, checked feature scope, and ran build and lint checks. | Established a reusable frontend component structure. |
| Backend API testing | Assisted in testing endpoints after their implementation and identifying unexpected API behaviour. | Used HTTP requests and checked response status codes, payloads, and database persistence. | Verified the behaviour of all 11 API endpoints. |
| Business-rule validation | Assisted in validating Trips, Destinations, and Activities layer by layer, including date constraints and invalid requests. | Reviewed validation logic and tested valid and invalid scenarios against the backend. | Verified date constraints and business-rule enforcement. |
| Frontend-backend integration | Assisted in connecting frontend functionality to backend APIs in the order Trips, Destinations, and Activities. | Manually tested CRUD workflows, API error handling, and data persistence in the browser. | Integrated the frontend with the backend for all three resource types. |

Code0 was used to support development and debugging. Its generated code and suggestions were reviewed and tested before being accepted into the application.

Additional details about the development process and AI-assisted activities are available in [DEVELOPMENT_NOTES.md](docs/DEVELOPMENT_NOTES.md).

## Known Limitations

- No user authentication or authorization.
- No multi-user access control.
- No pagination for trip listings.
- No automated unit or integration test suite.
- No travel booking, maps, or expense-management functionality.
- The application is not currently deployed.

These limitations are outside the current implementation scope.

## Future Improvements

- User authentication and authorization.
- Multi-user trip management.
- Pagination and search.
- Automated backend and frontend tests.
- Map integration and trip sharing.

---

**TripNest — Plan your trips, one destination at a time.**