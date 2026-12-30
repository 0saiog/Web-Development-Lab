require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/course_api";

// Browser origins allowed to call the API. Set CLIENT_URL to the frontend URL
// on Railway (comma-separate several origins). When unset, any origin is allowed.
const CLIENT_ORIGINS = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, health checks) are always allowed.
      if (!origin || CLIENT_ORIGINS.length === 0) {
        return callback(null, true);
      }
      return callback(null, CLIENT_ORIGINS.includes(origin.replace(/\/+$/, "")));
    }
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Course Management API",
    resources: { courses: "/api/courses", health: "/api/health" }
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/courses", courseRouter);

app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`
  });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Validation failed",
      details: Object.values(err.errors || {}).map((item) => item.message)
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

async function startServer() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  return app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer()
    .then((server) => {
      const shutdown = () => {
        server.close(() => {
          mongoose.disconnect().finally(() => process.exit(0));
        });
      };

      process.on("SIGTERM", shutdown);
      process.on("SIGINT", shutdown);
    })
    .catch((error) => {
      console.error("Failed to start server:", error.message);
      process.exit(1);
    });
}

module.exports = { app, startServer };
