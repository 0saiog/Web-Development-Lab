# CourseHub - Lab 10 React Frontend (Bonus)

The React frontend for the Lab 10 Course Management API, deployed on Railway as a second service from the same repository.

## Stack

- React 18 + Vite 5
- Plain CSS (no UI framework), responsive layout
- nginx 1.27 Alpine runtime for the production build

## Features

- Lists courses from `GET /api/courses` and shows API status from `GET /api/health`
- Create and edit courses in a modal form with client-side validation
- Delete courses with a confirmation dialog
- Search, category filter, sorting (newest, most enrolled, price, title) and summary stats
- Loading skeletons, empty states, error banner with retry, and toast notifications
- Accessible labels, dialogs (`role="dialog"` / `role="alertdialog"`), focus styles and reduced-motion support

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Base URL of the Lab 10 API, no trailing slash. Vite bakes `VITE_*` variables into the bundle at **build time**, so set it before `npm run build` (or as a Railway service variable before the service builds). |

Copy `.env.example` to `.env` for local development. `.env` is ignored by git and Docker.

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the production build
```

Start the API from the parent `Lab 10 task/` folder (`npm start` or `docker compose up --build`). When the API runs locally with `CLIENT_URL=http://localhost:5173`, browser requests from the dev server are allowed.

## Docker

```bash
docker build --build-arg VITE_API_URL=http://localhost:5000 -t course-client .
docker run -d --name course-client -p 5173:8080 course-client
```

The multi-stage `Dockerfile` builds the app with Node 22 and copies `dist/` into nginx. `nginx.conf.template` is rendered by the official nginx entrypoint and listens on `${PORT}` (default `8080`), with SPA fallback to `index.html` and long-lived caching for hashed assets.

`docker compose up --build` from `Lab 10 task/` starts the API, MongoDB and this client together.

## Railway deployment

- Service: `CourseHub-Frontend` in project `protective-serenity` (same repo as the API)
- Root Directory: `Lab 10 task/client`
- Build: Dockerfile (`Dockerfile`)
- Variable: `VITE_API_URL=https://web-development-lab-production-1b74561e.up.railway.app`
- Public domain: <https://coursehub-frontend-production.up.railway.app>
- The backend sets `CLIENT_URL=https://coursehub-frontend-production.up.railway.app` so CORS allows this origin.

See the parent `README.md` for the full deployment walkthrough.
