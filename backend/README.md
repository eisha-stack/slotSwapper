# SlotSwapper Backend

Node.js/Express backend with MongoDB and JWT authentication.

## Setup

1. Install dependencies:
```
cd backend
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/slotswapper
JWT_SECRET=your-secret-key-change-this-in-production
```

3. Start MongoDB locally (or use Atlas) and update `MONGODB_URI` accordingly.

4. Run the server:
```
npm run dev
```

## Endpoints

- POST `/api/auth/signup` → { name, email, password } → { token, user }
- POST `/api/auth/login` → { email, password } → { token, user }

Use `Authorization: Bearer <token>` for protected routes.

