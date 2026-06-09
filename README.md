# Productivity Analytics Chrome Extension with Full Stack Dashboard

A portfolio-ready productivity analytics system that tracks website usage from a Chrome Extension, syncs authenticated activity to an Express and MongoDB backend, and presents clean analytics in a React dashboard.

## Features

- Chrome Extension built with Manifest V3, background service worker, popup UI, content script, Chrome Storage API, active tab tracking, idle detection, and sync retry support.
- JWT authentication with registration, login, bcrypt password hashing, protected routes, and profile retrieval.
- Website tracking model for domains, categories, productive/unproductive labels, total time, daily logs, and session history.
- Reusable website classification service with configurable mappings for productive, unproductive, and neutral websites.
- React dashboard with Tailwind CSS, React Router, Axios, Recharts, dark/light mode, responsive layouts, date filters, summary cards, charts, and website breakdown tables.
- Weekly productivity report API with stored report snapshots and downloadable PDF generation.
- Production-minded backend structure with MVC routing, service layer, validation, centralized errors, rate limiting, Helmet, CORS, indexes, and environment configuration.
- GitHub-ready docs, Docker Compose for MongoDB/backend, and CI workflow.

## Architecture

```text
root/
|-- extension/          Chrome MV3 extension
|-- frontend/           React + Vite + Tailwind dashboard
|-- backend/            Express API + MongoDB models
|-- docker-compose.yml  MongoDB and backend services
|-- .env.example        Shared environment template
|-- README.md           Project documentation
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally, or Docker Desktop
- Google Chrome or any Chromium browser that supports Manifest V3

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create the backend environment file:

```bash
cp .env.example backend/.env
```

3. Start MongoDB locally, or run:

```bash
docker compose up mongo
```

4. Start the API and dashboard:

```bash
npm run dev
```

The API runs at `http://localhost:5000` and the dashboard runs at `http://localhost:5173`.

## Chrome Extension Setup

1. Open Chrome and go to `chrome://extensions`.
2. Enable Developer mode.
3. Select **Load unpacked** and choose the `extension` folder.
4. Open the extension popup, set the API URL to `http://localhost:5000/api`, and log in with your dashboard account.
5. Browse normally. The extension tracks only active, focused tabs and pauses during idle or locked browser states.

## Environment Variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Runtime environment |
| `PORT` | Backend port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT lifetime |
| `CLIENT_ORIGIN` | React dashboard origin for CORS |
| `EXTENSION_ORIGIN` | Chrome extension origin for CORS |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window in milliseconds |
| `RATE_LIMIT_MAX` | Maximum requests per rate-limit window |
| `REPORT_TIMEZONE` | Timezone label used in generated reports |

## API Documentation

All protected endpoints require:

```http
Authorization: Bearer <jwt>
```

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a user |
| `POST` | `/api/auth/login` | Authenticate a user |

### Tracking

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/tracking/save` | Save one or more tracking sessions |
| `GET` | `/api/tracking` | Get usage rows with date filters |
| `GET` | `/api/tracking/stats` | Get aggregated tracking stats |

### Analytics

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/analytics/dashboard` | Dashboard metrics, charts, and breakdown |
| `GET` | `/api/analytics/weekly-report` | Weekly report JSON |
| `GET` | `/api/analytics/weekly-report?format=pdf` | Download report PDF |

### User

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/user/profile` | Authenticated user profile |

## Sample Tracking Payload

```json
{
  "entries": [
    {
      "domain": "github.com",
      "url": "https://github.com",
      "title": "GitHub",
      "duration": 420,
      "startedAt": "2026-06-02T09:30:00.000Z",
      "endedAt": "2026-06-02T09:37:00.000Z"
    }
  ]
}
```

## Deployment Guide

- Backend: deploy to Render, Railway, Fly.io, or a VPS. Set environment variables and connect to MongoDB Atlas.
- Frontend: deploy `frontend/dist` to Vercel, Netlify, or static hosting. Set `VITE_API_BASE_URL`.
- Extension: update `extension/config.js` with the production API/dashboard URLs, then package the `extension` folder for Chrome Web Store submission.
- Database: use MongoDB Atlas with IP access rules and a strong database user password.

## Screenshots

Add project screenshots here after running locally:

- Dashboard overview
- Website breakdown
- Weekly report
- Chrome extension popup

## Suggested Commits

```bash
git add .
git commit -m "Initialize productivity analytics monorepo"
git commit -m "Add Express API with tracking and analytics services"
git commit -m "Add React dashboard and Chrome MV3 extension"
```

## Contributing

1. Create a feature branch.
2. Keep changes focused and documented.
3. Run linting and builds before opening a pull request.
4. Include screenshots for frontend or extension UI changes.

## License

This project is intended for portfolio and assignment use. Add a license file before publishing publicly.
