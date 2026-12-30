# Web-Development-Lab

CSE343 - Web Development course at ASU engineering.

## Labs

| Lab | Folder | Description |
| --- | --- | --- |
| Lab 2 | [Lab 2 task/](Lab%202%20task/Lab%202%20task.html) | Personal portfolio page built with semantic HTML and CSS (About, Projects, Contact). |
| Lab 3 & 4 | [Lab 3 & 4 task/](Lab%203%20%26%204%20task/) | Lab 3: interactive calculator with keyboard support. Lab 4: todo app with filters, inline editing, and localStorage persistence. |
| Lab 5 | [Lab 5 task/](Lab%205%20task/index.html) | Movie Watchlist built with React: add and remove movies, star ratings, comment reviews, and emoji star summaries. |
| Lab 7 | [Lab 8 task/lab 7/Frontend/mini-twitter/](Lab%208%20task/lab%207/Frontend/mini-twitter/) | Mini Twitter frontend built with React and Vite: create posts, view posts, and add comments. |
| Lab 8 | [Lab 8 task/](Lab%208%20task/index.js) | Express REST API for posts and comments, with CORS, validation, and JSON body parsing. |
| Lab 9 | [Lab 9 task/](Lab%209%20task/server.js) | Udemy-style Course Management API built with Express, Mongoose, MongoDB, and an Express Router, with full CRUD and automated endpoint tests. |
| Lab 10 | [Lab 10 task/](Lab%2010%20task/) | Dockerfile, Docker Compose (API + MongoDB 8 + React client), `/api/health` check, GitHub Actions CI, and Railway deployment (API + bonus React frontend service) built on the Lab 9 Course Management API. |

## Prerequisites

- A modern browser for Labs 2-5.
- Python 3 (or any static file server) to serve the static labs.
- Node.js 18+ and npm for Labs 7 and 8.
- Node.js 20.19+ and npm for Lab 9 (required by Mongoose 9 and the test runner dependency).
- MongoDB (local or MongoDB Atlas) for Lab 9.
- Docker Desktop for Lab 10 (Docker Engine and Docker Compose).
- An internet connection for Lab 5, which loads React, ReactDOM, and Babel from a CDN.

## Running

### Static labs (2, 3, 4, 5)

Serve the repository statically:

```bash
python -m http.server 8000
```

Then visit:

- `http://localhost:8000/Lab%202%20task/Lab%202%20task.html`
- `http://localhost:8000/Lab%203%20%26%204%20task/Lab%203%20task.html`
- `http://localhost:8000/Lab%203%20%26%204%20task/Lab%204%20task.html`
- `http://localhost:8000/Lab%205%20task/index.html`

Lab 5 loads React, ReactDOM, and Babel from a CDN, so an internet connection is required the first time it is opened.

### Lab 7 - Mini Twitter frontend

Lab 7 talks to the Lab 8 API, so start Lab 8 first.

```bash
cd "Lab 8 task/lab 7/Frontend/mini-twitter"
npm install
npm run dev
```

Vite serves the app at the URL it prints (by default `http://localhost:5173`).

To point the frontend at a different API, create a `.env` file in that folder:

```bash
VITE_API_URL=http://localhost:3000
```

### Lab 8 - Express API

```bash
cd "Lab 8 task"
npm install
npm start
```

The server runs at `http://localhost:3000`. Set the `PORT` environment variable to use a different port.

## Lab 8 API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Health message |
| GET | `/posts` | List all posts |
| POST | `/posts` | Create a post with `{ "name": "...", "content": "..." }` |
| GET | `/posts/:id` | Get a single post |
| GET | `/posts/:id/comments` | List a post's comments |
| POST | `/posts/:id/comments` | Add a comment with `{ "comment": "..." }` |

Invalid or incomplete request bodies return `400`. Unknown post IDs return `404`.

### Lab 9 - Course Management API

```bash
cd "Lab 9 task"
npm install
```

Create a `.env` file (see `.env.example`) with your MongoDB connection string:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/course_api
PORT=3000
```

Then start the server and run the tests:

```bash
npm start
npm test
```

### Lab 10 - Docker, Compose, CI and Railway (with bonus frontend)

The Lab 10 work lives in `Lab 10 task/` — a copy of the Lab 9 Course Management API extended for deployment (see `Lab 10 task/README.md` for the full walkthrough and Railway steps). The bonus React frontend (`CourseHub`, React + Vite) lives in `Lab 10 task/client/`:

```bash
cd "Lab 10 task"
npm install
npm test

docker build -t course-api .
docker run -d --name course-api -p 5000:5000 -e MONGO_URI="mongodb://host.docker.internal:27017/course_api" course-api

# or run the API, MongoDB and the built React client together
docker compose up --build

# frontend development server (expects the API at VITE_API_URL, default http://localhost:5000)
cd client
npm install
npm run dev
```

The CI workflow at `.github/workflows/ci.yml` runs two jobs on pushes and pull requests to `main`:

- **API** — `npm ci`, `npm test` (16 tests, including CORS) and `docker build` inside `Lab 10 task`
- **Client** — `npm ci`, `npm run build` with `VITE_API_URL` and `docker build` inside `Lab 10 task/client`

Live deployment (Railway project `protective-serenity`, same repo, two services):

- Frontend (bonus): <https://coursehub-frontend-production.up.railway.app>
- API: <https://web-development-lab-production-1b74561e.up.railway.app> — health check at `/api/health`, courses at `/api/courses`
- The API allows the frontend origin through `CLIENT_URL`, and the frontend bakes `VITE_API_URL` in at build time.

See [Lab 10 task/README.md](Lab%2010%20task/README.md) for the full API reference, environment variables, and sample requests.

## Lab 9 API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | API information |
| POST | `/api/courses` | Create a course |
| GET | `/api/courses` | List all courses |
| GET | `/api/courses/:id` | Get a single course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |

A course has `title`, `description`, `instructor`, `price`, `category`, and `enrolledStudents` (default `0`). Invalid input returns `400` and unknown course IDs return `404`.

## Project structure

```text
.
├── Lab 2 task/
│   ├── Lab 2 task.html
│   └── Lab 2 task.css
├── Lab 3 & 4 task/
│   ├── Lab 3 task.html
│   ├── Lab 3 task.css
│   ├── Lab 3 task.js
│   ├── Lab 4 task.html
│   ├── Lab 4 task.css
│   └── Lab 4 task.js
├── Lab 5 task/
│   ├── index.html
│   └── styles.css
├── Lab 8 task/
│   ├── index.js
│   ├── package.json
│   └── lab 7/Frontend/mini-twitter/
├── .github/
│   └── workflows/
│       └── ci.yml
├── Lab 9 task/
│   ├── models/Course.js
│   ├── routes/courseRouter.js
│   ├── tests/courseRoutes.test.js
│   ├── .env.example
│   ├── package.json
│   ├── README.md
│   └── server.js
├── Lab 10 task/
│   ├── client/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── CourseCard.jsx
│   │   │   │   └── CourseFormModal.jsx
│   │   │   ├── App.jsx
│   │   │   ├── api.js
│   │   │   ├── main.jsx
│   │   │   └── styles.css
│   │   ├── .dockerignore
│   │   ├── .env.example
│   │   ├── Dockerfile
│   │   ├── index.html
│   │   ├── nginx.conf.template
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── README.md
│   │   └── vite.config.js
│   ├── models/Course.js
│   ├── routes/courseRouter.js
│   ├── tests/cors.test.js
│   ├── tests/courseRoutes.test.js
│   ├── tests/health.test.js
│   ├── .dockerignore
│   ├── .env.example
│   ├── compose.yaml
│   ├── Dockerfile
│   ├── package.json
│   ├── README.md
│   └── server.js
├── .editorconfig
├── .gitignore
└── README.md
```

## Notes

- Lab 4 saves todos under the `cse343-lab4-todos` localStorage key.
- Lab 5 saves movies under the `cse343-lab5-movies` localStorage key.
- Lab 8 stores posts and comments in memory, so data resets when the server restarts.
- Lab 7 requires the Lab 8 server to be running to load or create posts.
- Lab 9 stores courses in MongoDB using the `MONGODB_URI` from `.env`; keep `.env` out of git.
- Lab 9 tests use an in-memory MongoDB instance, so they do not touch your real database.
- Lab 10 is a self-contained copy of the Lab 9 API in `Lab 10 task/` with Docker, Docker Compose, the `/api/health` route, and CI/CD added; its server reads `PORT` (default `5000`), `MONGO_URI` (or the Lab 9 `MONGODB_URI`) and optional `CLIENT_URL` (comma-separated CORS origins) from the environment.
- Lab 10 bonus: the React + Vite `CourseHub` frontend in `Lab 10 task/client/` consumes `/api/courses` and `/api/health` using `VITE_API_URL` (baked in at build time) and is deployed as a second Railway service from the same repo with root directory `Lab 10 task/client`.
- `.env` files in `Lab 9 task/` and `Lab 10 task/` are ignored by both git and Docker; never commit real connection strings.
