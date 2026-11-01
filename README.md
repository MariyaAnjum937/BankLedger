# BankLedger

BankLedger is organized as two independent applications:

- `backend/` contains the Express API, MongoDB models, and backend dependencies.
- `frontend/` contains the React + Vite web application and frontend dependencies.

## Install dependencies

Install each application separately:

```powershell
npm --prefix backend install
npm --prefix frontend install
```

## Run locally

1. Configure backend environment variables in `backend/.env`, including
   `MONGO_URI` and `JWT_SECRET`. For compatibility, the backend also loads a
   root-level `.env` if `backend/.env` is absent.
2. Start the API with `npm run backend:dev` (or `npm --prefix backend start`).
   The server listens on port `3000`.
3. In another terminal, start the UI with `npm run frontend:dev`.
4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The Vite development server proxies `/api` requests to `http://localhost:3000`.
Build the static frontend with `npm run frontend:build`; output is written to
`frontend/dist/`.

## Frontend functionality

The interface includes registration and sign-in, account creation and balance
overview, transfers, and the system-user-only initial-funds flow. Authentication
uses the token returned by the API in the current browser session. Initial funds
are only available when signed in as a system user.

## API routes used by the frontend

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/accounts`
- `POST /api/accounts`
- `GET /api/accounts/balance/:accountId`
- `POST /api/transactions`
- `POST /api/transactions/system/initial-funds`
