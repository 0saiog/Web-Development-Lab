# Lab 10 Task - Course Management API (Docker, Compose, CI/CD)

The Lab 9 Course Management API (Express.js, MongoDB, Mongoose) made deployable: containerized with Docker, wired with Docker Compose, checked by tests, shipped to Railway through GitHub Actions, and paired with a bonus React frontend deployed as a second Railway service.

## Features

- Mongoose `Course` model with validation and timestamps
- CRUD endpoints for courses under `/api/courses` plus `GET /api/health`
- Course routes separated into `routes/courseRouter.js`
- `enrolledStudents` defaults to `0`
- JSON validation and consistent error responses
- CORS allow-list configured with `CLIENT_URL` (comma-separated origins; any origin when unset)
- Automated tests with Node's test runner and an in-memory MongoDB server (16 tests, including CORS)
- Production `Dockerfile` (Node 22 Alpine, non-root `node` user) and `.dockerignore`
- `compose.yaml` with the API, MongoDB 8 (healthcheck), a persistent volume, and the built React client
- GitHub Actions CI workflow: API tests + Docker build and client build + Docker build
- Deployed on Railway with a managed MongoDB service and **Wait for CI** enabled
- **Bonus:** React + Vite `CourseHub` frontend in `client/` deployed as a second Railway service from the same repository

## Live deployment

| What | URL |
| --- | --- |
| Frontend (bonus) | <https://coursehub-frontend-production.up.railway.app> |
| API | <https://web-development-lab-production-1b74561e.up.railway.app> |
| Health | <https://web-development-lab-production-1b74561e.up.railway.app/api/health> |
| Courses | <https://web-development-lab-production-1b74561e.up.railway.app/api/courses> |
| CI runs | <https://github.com/0saiog/Web-Development-Lab/actions> |

## Project structure

```text
Lab 10 task/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── CourseCard.jsx
│   │   │   └── CourseFormModal.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf.template
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── vite.config.js
├── models/
│   └── Course.js
├── routes/
│   └── courseRouter.js
├── tests/
│   ├── cors.test.js
│   ├── courseRoutes.test.js
│   └── health.test.js
├── .dockerignore
├── .env.example
├── compose.yaml
├── Dockerfile
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

The CI workflow lives at the repository root in `.github/workflows/ci.yml`.

## Requirements

- Node.js 20.19+ and npm
- Docker Desktop (for the Docker and Compose tasks)
- A MongoDB connection string: local MongoDB, the Compose MongoDB service, or MongoDB Atlas
- A GitHub and a Railway account for deployment

## Environment variables

### API

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Port the API listens on. Defaults to `5000`. |
| `MONGO_URI` | Yes (except local fallback) | MongoDB connection string. Docker Compose sets it automatically. |
| `MONGODB_URI` | No | Lab 9 name for the same value; still accepted when `MONGO_URI` is not set. |
| `CLIENT_URL` | No | Browser origin(s) allowed by CORS, comma-separated (e.g. `https://your-frontend.up.railway.app`). Trailing slashes are ignored. When unset, any origin is allowed (handy for local development). |

### Frontend (`client/`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Recommended | Public base URL of the API (no trailing slash), e.g. `https://web-development-lab-production-1b74561e.up.railway.app`. Defaults to `http://localhost:5000`. Vite bakes `VITE_*` variables into the bundle at **build time**, so set it before `npm run build` (or as a Railway service variable before the frontend deploys). |

Copy `.env.example` to `.env` and edit it for local `npm start`. `.env` is ignored by git and Docker, so secrets never enter the repository or the image:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/course_api
PORT=5000
CLIENT_URL=http://localhost:5173
```

## Run locally

```bash
npm install
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

The server listens on `http://localhost:5000` by default (or the `PORT` in `.env`).

### Run the React frontend locally (bonus)

```bash
cd client
npm install
npm run dev
```

Vite serves CourseHub at `http://localhost:5173` and calls `VITE_API_URL` (default `http://localhost:5000`). The API's default `CLIENT_URL=http://localhost:5173` allows that origin. To build the static bundle:

```bash
npm run build      # outputs client/dist
npm run preview    # serves the production build locally
```

## Run with Docker (Lab 10 - Task 1)

```bash
docker build -t course-api .
docker run -d --name course-api -p 5000:5000 -e MONGO_URI="mongodb://host.docker.internal:27017/course_api" course-api
```

- The image reads `PORT` (default `5000`) and `MONGO_URI` from the environment at run time.
- Inside a container `localhost` is the container itself. If MongoDB runs on your machine, use `host.docker.internal`; an Atlas URI works too.
- Check it: `curl http://localhost:5000/api/health` returns `{"status":"ok"}`.

## Run with Docker Compose (Lab 10 - Task 2)

```bash
docker compose up --build
```

- `api` is built from the local `Dockerfile` and published on `http://localhost:5000`.
- `client` is built from `client/Dockerfile` (Node 22 build + nginx runtime) with `VITE_API_URL=http://localhost:5000` and published on `http://localhost:5173`.
- `mongo` uses the official `mongo:8` image, stores data in the `mongo-data` volume, and is checked with `mongosh` before the API starts.
- The API receives `MONGO_URI=mongodb://mongo:27017/course_api` and `CLIENT_URL=http://localhost:5173` over the Compose network.
- Stop with `docker compose down` (add `-v` to also delete the database volume).

To build the frontend image on its own:

```bash
cd client
docker build --build-arg VITE_API_URL=http://localhost:5000 -t course-client .
docker run -d --name course-client -p 5173:8080 course-client
```

## API

Base URL: `http://localhost:5000`

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/` | API information | `200 OK` |
| GET | `/api/health` | Health check | `200 OK` with `{ "status": "ok" }` |
| POST | `/api/courses` | Create a course | `201 Created` |
| GET | `/api/courses` | List all courses | `200 OK` |
| GET | `/api/courses/:id` | Get one course | `200 OK` |
| PUT | `/api/courses/:id` | Update a course | `200 OK` |
| DELETE | `/api/courses/:id` | Delete a course | `200 OK` |

### Course fields

| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | Required, trimmed |
| `description` | String | Required, trimmed |
| `instructor` | String | Required, trimmed |
| `price` | Number | Required, must be `>= 0` |
| `category` | String | Required, trimmed |
| `enrolledStudents` | Number | Optional, defaults to `0`, must be `>= 0` |

### Create a course

```http
POST /api/courses
Content-Type: application/json

{
  "title": "The Complete Web Development Bootcamp",
  "description": "Learn HTML, CSS, JavaScript, Node.js, and MongoDB from scratch.",
  "instructor": "Angela Yu",
  "price": 19.99,
  "category": "Web Development"
}
```

Response (`201`):

```json
{
  "_id": "6750f5b2c1a2b3d4e5f60718",
  "title": "The Complete Web Development Bootcamp",
  "description": "Learn HTML, CSS, JavaScript, Node.js, and MongoDB from scratch.",
  "instructor": "Angela Yu",
  "price": 19.99,
  "category": "Web Development",
  "enrolledStudents": 0,
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

### Update a course

```http
PUT /api/courses/<course-id>
Content-Type: application/json

{
  "price": 14.99,
  "enrolledStudents": 250
}
```

Only the allowed course fields are updated and at least one field is required.

### Error responses

- `400` - invalid course ID, invalid JSON, no update fields, or validation failure
- `404` - course or route not found
- `500` - unexpected server error

## Testing

```bash
npm test
```

Runs all three test files with Node's test runner: the health check (no database needed), the full course CRUD suite against an in-memory MongoDB instance, and the CORS allow-list tests (allowed origin, multiple origins, blocked origin, and preflight). `mongodb-memory-server` downloads a MongoDB binary the first time tests run, so the first run needs an internet connection.

## CI/CD (Lab 10 - Task 5)

`.github/workflows/ci.yml` runs on every push and pull request to `main` and has two jobs:

**API - test and build Docker image** (working directory `Lab 10 task`)

1. Checkout the repository
2. Set up Node 22 with npm caching
3. `npm ci` inside `Lab 10 task`
4. `npm test`
5. `docker build -t course-api:ci .`

**Client - build React app and Docker image** (working directory `Lab 10 task/client`)

1. Checkout the repository
2. Set up Node 22 with npm caching
3. `npm ci` inside `Lab 10 task/client`
4. `npm run build` with `VITE_API_URL` set to the deployed API URL
5. `docker build --build-arg VITE_API_URL=... -t course-client:ci .`

A red run blocks the pipeline; a green run allows deployment. Both Railway services wait for CI before deploying.

## Deploy to Railway (Lab 10 - Tasks 4, 5 and 6)

What was actually configured for this repo:

1. On [railway.com](https://railway.com): **New Project -> Deploy from GitHub repo** and select `0saiog/Web-Development-Lab`.
2. Backend service (`Web-Development-Lab`) -> **Settings**:
   - **Root Directory**: `Lab 10 task`
   - **Dockerfile Path**: `Dockerfile` (so Railway builds with Docker instead of Railpack)
3. Add the database: on the project canvas **+ New -> Docker Image** with image `mongo:8`, name it `mongo`, and attach a volume mounted at `/data/db` (the volume keeps courses across deploys).
4. Backend service -> **Variables**: add
   `MONGO_URI = mongodb://mongo.railway.internal:27017/course_api`
   (`mongo.railway.internal` is the database service's private-network hostname; an Atlas connection string works too).
5. Backend service -> **Settings -> Networking -> Generate Domain** and open `https://<your-domain>/api/health`; it returns `{"status":"ok"}`.
6. Backend service -> **Settings -> Wait for CI**: enable it so Railway holds each deployment until the GitHub Actions workflow on that commit succeeds.
7. To verify the guard: temporarily break a test, push, and watch the red Actions run; Railway marks the deployment **SKIPPED** (`CI check suite failed`). Fix the test, push again, and the green run deploys.

### Live deployment

- API base URL: <https://web-development-lab-production-1b74561e.up.railway.app>
- Health check: <https://web-development-lab-production-1b74561e.up.railway.app/api/health>
- Courses: <https://web-development-lab-production-1b74561e.up.railway.app/api/courses>
- Frontend (bonus): <https://coursehub-frontend-production.up.railway.app>
- GitHub Actions runs: <https://github.com/0saiog/Web-Development-Lab/actions>
- Railway project: `protective-serenity` (services `Web-Development-Lab`, `CourseHub-Frontend`, and `mongo` with volume `mongo-volume`)
- Backend variables: `MONGO_URI`, `CLIENT_URL=https://coursehub-frontend-production.up.railway.app`
- Frontend variable: `VITE_API_URL=https://web-development-lab-production-1b74561e.up.railway.app`

The app already binds to `0.0.0.0` and reads `PORT`, `MONGO_URI`, and `CLIENT_URL` from the environment, so the same image runs locally and on Railway.

## Bonus: deploy the React frontend as a second Railway service

The frontend is a separate Vite project in `client/` (React 18 + Vite 5). Its production `Dockerfile` builds the static bundle with Node 22 and serves `dist/` with nginx on Railway's `PORT` (`nginx.conf.template` listens on `${PORT}` and adds SPA fallback + asset caching).

What was configured on Railway in the same project (`protective-serenity`) and environment (`production`):

1. **+ New -> GitHub Repo** -> `0saiog/Web-Development-Lab` (same repository as the API). Name the service `CourseHub-Frontend`.
2. **Settings -> Source -> Root Directory**: `Lab 10 task/client`.
3. **Settings -> Build**: Dockerfile path `Dockerfile` (the service detects and builds `client/Dockerfile`). The image build takes `VITE_API_URL` as a build arg from Railway service variables.
4. **Variables**: add `VITE_API_URL = https://web-development-lab-production-1b74561e.up.railway.app` **before** the first successful build, because Vite bakes `VITE_*` values into the static JS at build time.
5. **Settings -> Networking -> Generate Domain**: `https://coursehub-frontend-production.up.railway.app`.
6. **Wait for CI**: the deployment trigger for this service has `checkSuites: true`, so it deploys only after the GitHub Actions workflow passes for the pushed commit.
7. Back on the backend service, set **Variables** -> `CLIENT_URL = https://coursehub-frontend-production.up.railway.app` and redeploy. The API then returns `Access-Control-Allow-Origin: https://coursehub-frontend-production.up.railway.app` for the frontend's requests (and still blocks other origins).

Verification:

- `https://coursehub-frontend-production.up.railway.app` serves the React app over HTTPS and its built JS bundle contains the Railway API URL.
- The UI shows **API online**, lists courses from MongoDB, and creates/edits/deletes courses through the live API.
- `curl -H "Origin: https://coursehub-frontend-production.up.railway.app" https://web-development-lab-production-1b74561e.up.railway.app/api/health` returns the matching `Access-Control-Allow-Origin` header; an unlisted origin gets no CORS header.
