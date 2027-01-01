# SocietyEase

SocietyEase is a MERN portal for apartment-community home-service requests, electronics delivery and installation bookings, apartment shifting approvals, digital gate passes, and notices. Resident, staff, and admin access is role-aware.

## Requirements

- Node.js 20 or newer and npm
- MongoDB (local or hosted)

This is a Node.js project, so setup uses npm rather than a Python virtual environment. The backend and frontend have separate `package.json` files and local `node_modules` directories.

## Setup

1. Copy `backend/.env.example` to `backend/.env`, set a long random `JWT_SECRET`, and set `MONGODB_URI` to your MongoDB connection string.
2. In a terminal, install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. In a second terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The API is normally at `http://localhost:5000/api`.

The frontend API base URL can be changed with `frontend/.env` using `VITE_API_URL`. `GET /api/health` reports whether MongoDB is connected; it returns HTTP 503 while the database is unavailable.

## Demo accounts

Copy the `SEED_ADMIN_PASSWORD`, `SEED_STAFF_PASSWORD`, and `SEED_RESIDENT_PASSWORD` values from `backend/.env.example` into `backend/.env` and replace them with unique passwords of at least 12 characters. Then run:

```powershell
cd backend
npm run seed
```

The seed creates:

| Role | Email |
| --- | --- |
| Admin | `admin@societyease.local` |
| Staff | `staff@societyease.local` |
| Resident (Block A, Flat 402) | `resident@societyease.local` |
| Resident (Block B, Flat 205) | `resident2@societyease.local` |

Use the passwords you set in `.env`. The seed is idempotent and only creates these accounts if they do not already exist. Never use these demo accounts in production.

It also adds sample electrical and plumbing service requests, an approved AC delivery with a gate pass, a pending move-out booking with a partially completed clearance checklist, matching active-slot counts, and society/block notices. Demo booking dates are set two weeks ahead on the first seed run.

Residents can alternatively register through the app; public registration always creates a resident account. Staff/admin accounts should be created through the seed script or an appropriately secured administrative process.

## Workflows

- **Home services:** Residents create and track tickets. Admins assign staff. Staff update assigned tickets from `Assigned` to `In Progress` to `Resolved`; admins and owners can close or cancel only when the transition rules allow.
- **Electronics:** Residents request delivery/installation slots. A block/date/time slot allows up to two active electronics bookings.
- **Shifting:** Residents request move-in or move-out slots. Each block/date/time slot allows one active shifting booking. Admins maintain the move-out clearance checklist; approval requires dues cleared, no pending complaints, and lift slot confirmed.
- **Gate passes:** Admin approval issues a unique six-digit pass. Staff/admin can verify it at `/api/bookings/verify-pass/:code`.
- **Notices:** Admins post announcements for `ALL` or a specific block. Residents see notices for their block and `ALL`.

Slot capacity is reserved when a booking is created and released when it is rejected, cancelled, or completed. The backend uses an atomic MongoDB capacity counter for concurrent requests.

## API and verification

The main API endpoints are under `/api`: `auth`, `services`, `bookings`, `notices`, `dashboard`, and `users`. See `postman_collection.json` for request examples. Protected endpoints require `Authorization: Bearer <JWT>`.

Run backend tests:

```powershell
cd backend
npm install
npm test
```

Build the frontend:

```powershell
cd frontend
npm install
npm run build
```"# Society_Ease-Home_service_Project-bycode0_extension" 
