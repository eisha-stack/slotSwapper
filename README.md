# SlotSwapper

SlotSwapper is a peer‑to‑peer time‑slot scheduling app. Users mark events as swappable, browse other users’ swappable events, and request swaps. The recipient can accept or reject. On acceptance, event ownership is exchanged.

## Design Overview
- **Frontend**: React + Vite (`frontend/`), minimal UI, axios client with JWT Bearer auth, Vite dev proxy to backend.
- **Backend**: Node.js/Express (`backend/`), MongoDB via Mongoose, JWT auth.
- **Data Model**:
  - `User`: name, email (unique), password (bcrypt hashed)
  - `Event` (slot): `userId`, `title`, `startTime`, `endTime`, `status ∈ { BUSY, SWAPPABLE, SWAP_PENDING }`
  - `SwapRequest`: `fromUserId`, `toUserId`, `offeredSlotId`, `requestedSlotId`, `status ∈ { pending, accepted, rejected }`, `resolvedAt`
- **Swap flow**:
  - Request: requester offers one of their SWAPPABLE events for someone else’s SWAPPABLE event → server creates `SwapRequest(pending)` and sets both events to `SWAP_PENDING`.
  - Response: reject → both revert to `SWAPPABLE`; accept → exchange owners and set both to `BUSY`.

## Run Locally

### Prereqs
- Node.js 18+
- MongoDB (local or Atlas). If local, default is `mongodb://127.0.0.1:27017`.

### Backend
```
cd backend
npm install
copy .env.example .env   # Windows (or: cp .env.example .env)
# Edit .env:
# PORT=3001
# MONGODB_URI=mongodb://127.0.0.1:27017/slotswapper   # or your Atlas URI
# JWT_SECRET=your-secret-key
npm run dev
```
Expected logs: `Connected to MongoDB` and `Server running on port 3001`.

### Frontend
```
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (default `http://localhost:5173`). Dev proxy forwards `/api` to `http://localhost:3001`.

### Login / Sign up
Use the UI to sign up or log in. The JWT token is stored in `localStorage` and attached to subsequent `/api` calls.

## API Endpoints
All protected endpoints require the header:
```
Authorization: Bearer <token>
```

### Auth (public)
- POST `/api/auth/signup` → body `{ name, email, password }` → `{ token, user }`
- POST `/api/auth/login` → body `{ email, password }` → `{ token, user }`

### Events (auth; only caller’s events)
- GET `/api/events` → list my events
- POST `/api/events` → create `{ title, startTime, endTime, status? }`
- GET `/api/events/:id` → get my event
- PUT `/api/events/:id` → update `{ title?, startTime?, endTime?, status? }`
- DELETE `/api/events/:id` → delete my event

### Marketplace (auth)
- GET `/api/swappable-slots` → all `SWAPPABLE` events not owned by the caller

### Swaps (auth)
- POST `/api/swap-request` → body `{ mySlotId, theirSlotId }`
  - Validates both are `SWAPPABLE`, creates `SwapRequest(pending)`, sets both events → `SWAP_PENDING`.
- POST `/api/swap-response/:requestId` → body `{ accept: boolean }`
  - If `false`: mark request `rejected`, set both events → `SWAPPABLE`.
  - If `true`: mark request `accepted`, exchange `userId` between events, set both → `BUSY`.

## Assumptions & Choices
- Kept the status state machine minimal (BUSY/SWAPPABLE/SWAP_PENDING) for clarity.
- Did not add calendar overlap checks or MongoDB multi‑document transactions; can be added if required.
- Auth uses simple JWT in header; no refresh tokens or email verification in scope.

## Challenges
- Ensuring swaps don’t double‑book: handled by `SWAP_PENDING` during review.
- Smooth DX: axios interceptor for auth, Vite proxy for local dev, clear error responses.

## Project Structure
```
frontend/   # React app (Vite)
backend/    # Express + MongoDB + JWT
```

## Quick cURL
Sign up:
```
curl -X POST http://localhost:3001/api/auth/signup -H "Content-Type: application/json" \
  -d '{"name":"User A","email":"a@example.com","password":"demo123"}'
```
List my events:
```
curl http://localhost:3001/api/events -H "Authorization: Bearer <token>"
```
