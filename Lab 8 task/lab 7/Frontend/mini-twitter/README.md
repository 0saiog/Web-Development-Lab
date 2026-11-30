# Mini-Twitter (Lab 7)

A small React + Vite frontend for creating posts, viewing posts, and adding comments.

It talks to the Lab 8 Express API, which must be running for posts and comments to load.

## Features

- List all posts
- Create a new post with a title and content
- Open a post to read its content and comments
- Add a comment to a post
- Loading and error states when the API is unreachable

## Requirements

- Node.js and npm
- The Lab 8 Express API running at `http://localhost:3000`

## Run the backend

From the repository root:

```bash
cd "Lab 8 task"
npm install
npm start
```

## Run the frontend

```bash
cd "Lab 8 task/lab 7/Frontend/mini-twitter"
npm install
npm run dev
```

Vite serves the app at the URL it prints (by default `http://localhost:5173`).

## API URL

The frontend uses `http://localhost:3000` by default. To point it at a different server, create a `.env` file in this folder:

```bash
VITE_API_URL=http://localhost:3000
```

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - build for production
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint
