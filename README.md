# SocietyEase

SocietyEase is a role-aware portal for apartment communities. It brings resident service requests, delivery and installation bookings, apartment moves, gate passes, and community notices into one application for residents, staff, and administrators.

## Features and functionality

- **Home services:** Residents create and track maintenance requests. Admins assign staff, and staff update assigned requests through their workflow.
- **Electronics bookings:** Residents request delivery and installation slots, with capacity limits per block, date, and time.
- **Apartment shifting:** Residents request move-in or move-out slots. Admins review move-out clearances before approval.
- **Gate passes:** Admins approve bookings and issue unique six-digit passes; staff and admins can verify them.
- **Notices:** Admins post announcements for the whole community or a specific block.
- **Role-aware access:** Residents, staff, and admins receive access to the workflows intended for their role.

## Technologies used

- **Frontend:** React 18, React Router, Vite, and Axios
- **Backend:** Node.js 20+, Express, and Zod request validation
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens and bcryptjs password hashing
- **Testing:** Node.js test runner and Supertest

## Application architecture

The React single-page application uses Axios to call the Express REST API. Express routes apply request validation and authentication middleware before controllers handle each request. Controllers use Mongoose models to read and update MongoDB. JWT authentication protects private API routes, and role checks control access to staff and administrator actions. The API is served under `/api`; the Vite development server serves the frontend separately.

## Requirements

- Node.js 20 or newer and npm
- A running MongoDB instance, local or hosted

## Setup and installation

1. Start MongoDB and open a terminal in the repository.
2. Create the backend environment file:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

3. Edit `backend/.env`: set a long random `JWT_SECRET`, confirm `MONGODB_URI`, and set unique passwords of at least 12 characters for the seed accounts.
4. Install backend dependencies:

   ```powershell
   npm install
   ```

5. In a second terminal, install frontend dependencies:

   ```powershell
   cd frontend
   npm install
   ```

## Run the application

In the backend terminal, optionally load the demo data and start the API:

```powershell
cd backend
npm run seed
npm run dev
```

In a second terminal, start the frontend:

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal, normally `http://localhost:5173`. The API is normally available at `http://localhost:5000/api`. `GET /api/health` reports whether the API can reach MongoDB and returns HTTP 503 while the database is unavailable. The frontend API URL can be changed with `VITE_API_URL` in `frontend/.env`.

## Demo accounts

The seed script creates these accounts using the passwords configured in `backend/.env`:

| Role | Email |
| --- | --- |
| Admin | `admin@societyease.local` |
| Staff | `staff@societyease.local` |
| Resident (Block A, Flat 402) | `resident@societyease.local` |
| Resident (Block B, Flat 205) | `resident2@societyease.local` |

The seed is idempotent and only creates these accounts if they do not already exist. It also creates sample service requests, an approved AC delivery with a gate pass, a pending move-out booking, slot counts, and society/block notices. Never use demo accounts in production. Residents can also register in the app; public registration creates resident accounts only.

## Short demonstration

1. Sign in as a resident and review the dashboard and notices.
2. Create a home-service request and submit an electronics or shifting booking.
3. Sign in as an admin to assign a service request, review a booking, or post a notice.
4. Sign in as staff or admin and verify an issued gate pass from the gate-verification page.

## Screenshots

### Resident registration

![SocietyEase resident registration page](docs/screenshots/resident-registration.png)

### Resident dashboard

![SocietyEase resident dashboard](docs/screenshots/resident-dashboard.png)

### Home service requests

![SocietyEase home service requests page](docs/screenshots/service-requests.png)

### Society notices

![SocietyEase society notices page](docs/screenshots/society-notices.png)

## API and verification

The main API groups are `/api/auth`, `/api/services`, `/api/bookings`, `/api/notices`, `/api/dashboard`, and `/api/users`. See `postman_collection.json` for request examples. Protected endpoints require `Authorization: Bearer <JWT>`.

Run backend tests:

```powershell
cd backend
npm test
```

Build the frontend:

```powershell
cd frontend
npm run build
```

## AI development experience

Code0 was used during development to explore the project, implement features, refine the interface, and verify changes. Specific tasks included:

1. Implementing the home-service request, electronics booking, apartment-shifting, gate-pass, and notice workflows across the frontend and API.
2. Connecting the backend to MongoDB and building an idempotent seed script for demo users, bookings, service requests, and notices.
3. Improving the appliance-selection interface and creating a custom society-themed sign-in background.
4. Fixing the Vite/React development setup and using backend tests and a frontend production build to verify changes.
