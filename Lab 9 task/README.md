# Lab 9 Task - Course Management API

An Udemy-style backend for managing courses, built with Express.js, MongoDB, Mongoose, and Express Router.

## Features

- Mongoose `Course` model with validation and timestamps
- CRUD endpoints for courses under `/api/courses`
- Course routes separated into `routes/courseRouter.js`
- `enrolledStudents` defaults to `0`
- JSON validation and consistent error responses
- Automated endpoint tests using Node's test runner and an in-memory MongoDB server

## Project structure

```text
Lab 9 task/
├── models/
│   └── Course.js
├── routes/
│   └── courseRouter.js
├── tests/
│   └── courseRoutes.test.js
├── .env.example
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Requirements

- Node.js 20.19+ and npm
- A MongoDB connection string (local MongoDB or MongoDB Atlas)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and set your MongoDB URI:

   ```bash
   MONGODB_URI=mongodb://127.0.0.1:27017/course_api
   PORT=3000
   ```

   For MongoDB Atlas, use your cluster URI instead, for example:

   ```bash
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/course_api?retryWrites=true&w=majority
   ```

3. Start the server:

   ```bash
   npm start
   ```

   For development with automatic restarts:

   ```bash
   npm run dev
   ```

The server runs at `http://localhost:3000` by default. If `MONGODB_URI` is not set, it falls back to `mongodb://127.0.0.1:27017/course_api`.

## API

Base URL: `http://localhost:3000/api/courses`

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| POST | `/api/courses` | Create a course | `201 Created` |
| GET | `/api/courses` | List all courses | `200 OK` |
| GET | `/api/courses/:id` | Get one course | `200 OK` |
| PUT | `/api/courses/:id` | Update a course | `200 OK` |
| DELETE | `/api/courses/:id` | Delete a course | `200 OK` |

`GET /` returns basic API information.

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

### List all courses

```http
GET /api/courses
```

Returns an array of course documents.

### Get one course

```http
GET /api/courses/<course-id>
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

Only the allowed course fields are updated. Provide at least one field. Validation rules still apply.

### Delete a course

```http
DELETE /api/courses/<course-id>
```

Response (`200`):

```json
{
  "message": "Course deleted successfully",
  "course": {
    "_id": "6750f5b2c1a2b3d4e5f60718",
    "title": "The Complete Web Development Bootcamp",
    "...": "remaining course fields"
  }
}
```

### Error responses

- `400` - invalid course ID, invalid JSON, no update fields, or validation failure
- `404` - course or route not found
- `500` - unexpected server error

Validation errors include details:

```json
{
  "error": "Validation failed",
  "details": ["Price cannot be negative"]
}
```

## Testing

```bash
npm test
```

The test suite starts the Express app against an in-memory MongoDB instance and covers:

- Creating a course and checking the default `enrolledStudents` value
- Listing all courses and fetching a single course
- Updating and deleting courses
- Invalid IDs, missing courses, invalid bodies, and malformed JSON
- A full create-read-update-delete flow with sample data

`mongodb-memory-server` downloads a MongoDB binary the first time tests run, so the first test run needs an internet connection.
