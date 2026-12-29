# Lab 10 Task - Course Management API (Docker, Compose, CI/CD)

The Lab 9 Course Management API (Express.js, MongoDB, Mongoose) made deployable: containerized with Docker, wired with Docker Compose, checked by a health test, and shipped to Railway through GitHub Actions.

## Features

- Mongoose `Course` model with validation and timestamps
- CRUD endpoints for courses under `/api/courses` plus `GET /api/health`
- Course routes separated into `routes/courseRouter.js`
- `enrolledStudents` defaults to `0`
- JSON validation and consistent error responses
- Automated tests with Node's test runner and an in-memory MongoDB server
- Production `Dockerfile` (Node 22 Alpine, non-root `node` user) and `.dockerignore`
- `compose.yaml` with the API, MongoDB 8 (healthcheck) and a persistent volume
- GitHub Actions CI workflow: `npm ci`, `npm test`, `docker build`
- Deployed on Railway with a managed MongoDB service and **Wait for CI** enabled

## Live deployment

| What | URL |
| --- | --- |
| API | <https://web-development-lab-production-1b74561e.up.railway.app> |
| Health | <https://web-development-lab-production-1b74561e.up.railway.app/api/health> |
| Courses | <https://web-development-lab-production-1b74561e.up.railway.app/api/courses> |
| CI runs | <https://github.com/0saiog/Web-Development-Lab/actions> |

## Project structure

```text
Lab 10 task/
├── models/
│   └── Course.js
├── routes/
│   └── courseRouter.js
├── tests/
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

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Port the API listens on. Defaults to `5000`. |
| `MONGO_URI` | Yes (except local fallback) | MongoDB connection string. Docker Compose sets it automatically. |
| `MONGODB_URI` | No | Lab 9 name for the same value; still accepted when `MONGO_URI` is not set. |

Copy `.env.example` to `.env` and edit it for local `npm start`. `.env` is ignored by git and Docker, so secrets never enter the repository or the image:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/course_api
PORT=5000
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
- `mongo` uses the official `mongo:8` image, stores data in the `mongo-data` volume, and is checked with `mongosh` before the API starts.
- The API receives `MONGO_URI=mongodb://mongo:27017/course_api` over the Compose network.
- Stop with `docker compose down` (add `-v` to also delete the database volume).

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

Runs both test files with Node's test runner: the health check (no database needed) and the full course suite against an in-memory MongoDB instance. `mongodb-memory-server` downloads a MongoDB binary the first time tests run, so the first run needs an internet connection.

## CI/CD (Lab 10 - Task 5)

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

1. Checkout the repository
2. Set up Node 22 with npm caching
3. `npm ci` inside `Lab 10 task`
4. `npm test`
5. `docker build -t course-api:ci .`

A red run blocks the pipeline; a green run allows deployment.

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
- GitHub Actions runs: <https://github.com/0saiog/Web-Development-Lab/actions>
- Railway project: `protective-serenity` (services `Web-Development-Lab` + `mongo` with volume `mongo-volume`)

The app already binds to `0.0.0.0` and reads `PORT` and `MONGO_URI` from the environment, so the same image runs locally and on Railway.
