# SwiftParcel – Courier Booking & Tracking System

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Practical:** SET A  
**Student:** Dev Shah  
**Roll Number:** 24DCS114  
**Batch:** B

---

## 1. Project Overview

SwiftParcel is a full-stack courier booking and tracking application developed using React, Node.js, Express.js and MongoDB.

Customers can register, log in, book courier parcels, view their parcel history and cancel bookings that have not yet entered transit. Agents can manage hub operations and update parcel delivery statuses.

The application also implements JWT authentication, role-based authorization, server-side validation, NodeCache for API response caching, and Node.js EventEmitter for asynchronous booking notifications.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Caching | NodeCache |
| Asynchronous events | Node.js EventEmitter |
| API testing | Postman |
| Development tools | VS Code, Git, GitHub |

## 3. Project Structure

```text
SwiftParcel/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
│
├── .gitignore
└── README.md
```

## 4. Features

### Customer Features
- Customer registration and login.
- JWT-based authentication.
- Book a courier parcel.
- View personal parcel history.
- Filter parcels by delivery status.
- Cancel parcels only while their status is `booked`.
- View tracking IDs, destination, weight, service type and delivery charges.

### Agent Features
- Protected Agent Panel.
- Update parcel delivery status.
- Manage courier hub operational status.
- Role-based access control.

### Backend Features
- REST API architecture.
- Password hashing using bcrypt.
- JWT authentication and authorization middleware.
- Parcel request validation.
- Mongoose schemas and database indexes.
- Standardized error handling.
- Request logging.
- NodeCache with a 60-second TTL.
- EventEmitter-based asynchronous booking notifications.

## 5. Installation and Setup

### Prerequisites
- Node.js and npm.
- MongoDB Atlas account or accessible MongoDB instance.
- Git.
- Postman (for API testing).

### Clone the repository

```bash
git clone https://github.com/Devshah2305/itue301-exam-24DCS114-B.git
cd itue301-exam-24DCS114-B
```

### Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
PORT=5001
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5001`

### Seed the courier hubs

From the backend directory:

```bash
node scripts/seedHubs.js
```

### Frontend setup

Open another Terminal window:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

### Production build

```bash
cd frontend
npm run build
```

The production build is generated in the `frontend/dist` directory.

## 6. API Endpoints

Base URL: `http://localhost:5001/api/v1`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a customer | Public |
| POST | `/auth/login` | Customer/agent login | Public |
| GET | `/hubs` | Retrieve operational hubs | Public |
| PATCH | `/hubs/:id` | Update hub information | Agent/Admin |
| POST | `/parcels` | Book a parcel | Customer |
| GET | `/parcels/my` | Retrieve customer's parcels | Customer |
| PATCH | `/parcels/:id/cancel` | Cancel a booked parcel | Parcel owner |
| PATCH | `/parcels/:id/status` | Update parcel delivery status | Agent/Admin |

## 7. Parcel Charge Calculation

The base delivery charge is calculated using:

`Base Charge = ₹50 + (₹20 × Weight in kg)`

For express delivery, the calculated charge is multiplied by 1.5.

Example for a 2 kg express parcel:

`(50 + (20 × 2)) × 1.5 = ₹135`

The charge is calculated on the backend and is not trusted from the client request.

## 8. Richardson Maturity Model

The SwiftParcel REST API follows **Richardson Maturity Model Level 2**.

The API uses:
- Separate resources such as customers, hubs and parcels.
- HTTP methods such as GET, POST and PATCH according to their intended operations.
- HTTP response codes such as 200, 201, 400, 401, 403, 404 and 409.

The implementation does not provide hypermedia controls or HATEOAS links in responses, so it does not reach Level 3.

## 9. Lazy Loading and Bundle Size Analysis

React's `React.lazy()` and `Suspense` are used to load application pages on demand. The Agent Panel is separated into its own JavaScript chunk instead of being included in the initial application bundle.

### Production build measurements

| Generated file | Size | Gzip size |
|---|---:|---:|
| Main application JS | 272.61 kB | 87.22 kB |
| AgentPanel chunk | 4.83 kB | 1.54 kB |
| MyParcels chunk | 5.21 kB | 1.79 kB |
| BookParcel chunk | 4.70 kB | 1.66 kB |
| CSS | 12.18 kB | 3.22 kB |

These values are from the recorded Vite production build. Recheck them if the source code changes.

## 10. NodeCache Performance Analysis

NodeCache is used to cache the operational hub list.

- Cache TTL: 60 seconds.
- First request: cache MISS; data is fetched from MongoDB.
- Subsequent request: cache HIT; data is returned from memory.
- Updating a hub invalidates the cached hub list.

The API includes an `X-Cache` response header to identify cache hits and misses.

### Cache timing measurements

Record the actual response times from Postman in the table below.

| Test | Cache status | Response time |
|---|---|---|
| Request 1 | MISS | Enter measured value (ms) |
| Request 2 | HIT | Enter measured value (ms) |
| Request 3 | HIT | Enter measured value (ms) |
| Request 4 | HIT | Enter measured value (ms) |
| Request 5 | MISS | Enter measured value (ms) |
| Request 6 | MISS | Enter measured value (ms) |

Average MISS time:

`(MISS 1 + MISS 2 + MISS 3) / 3`

Average HIT time:

`(HIT 1 + HIT 2 + HIT 3) / 3`

The cache reduces repeated database reads by serving previously retrieved hub data from memory. Actual latency improvement should be evaluated using the recorded measurements.

## 11. EventEmitter and Asynchronous Notifications

A custom EventEmitter instance is used to trigger a notification after a parcel is successfully booked.

Workflow:
1. Customer sends a parcel booking request.
2. Backend validates and saves the parcel in MongoDB.
3. Backend emits the `parcel-booked` event.
4. The notification listener handles the event asynchronously.
5. A simulated SMS notification is logged after a two-second delay.

The HTTP response does not wait for the simulated notification to finish.

## 12. Error Handling and Validation

The backend handles:
- Invalid parcel input: HTTP 400.
- Duplicate records: HTTP 409.
- Missing or invalid authentication: HTTP 401.
- Unauthorized roles: HTTP 403.
- Unknown routes: HTTP 404.

Sensitive information such as password hashes and JWT secrets must not be exposed in API responses or committed to GitHub.

## 13. Multi-Instance Scaling Analysis

The current application uses in-memory NodeCache and a process-local EventEmitter.

If three backend instances are deployed behind a load balancer, each instance will have its own separate cache and event listeners.

Potential problems:
- Cache inconsistency: one server may have stale hub information while another has updated information.
- Cache invalidation: updating a hub on one instance does not automatically clear the cache on other instances.
- Process-local events: an event emitted by one instance is not automatically received by the other instances.
- Process failure: an in-memory event may be lost if the server stops before processing it.

### Proposed solution

For a scalable multi-instance deployment:
- Use Redis as a shared distributed cache.
- Use Redis Pub/Sub or a message broker for cross-instance event communication.
- Use a durable message queue such as RabbitMQ for reliable notification processing.
- Use centralized logging and monitoring to track requests and background tasks.

## 14. Security

- Passwords are hashed using bcrypt.
- JWT tokens are used for authenticated API access.
- Role-based authorization restricts agent operations.
- Customers can access only their own parcels.
- Environment variables store database credentials and JWT secrets.
- `.env` is excluded from Git using `.gitignore`.

## 15. Conclusion

SwiftParcel demonstrates a full-stack courier booking and tracking system using React, Express.js and MongoDB. It integrates authentication, role-based authorization, REST APIs, database validation, caching, asynchronous notifications and lazy loading.

The project demonstrates practical implementation of modern web development concepts and provides a foundation for future improvements such as distributed caching, durable message queues and deployment across multiple backend instances.
