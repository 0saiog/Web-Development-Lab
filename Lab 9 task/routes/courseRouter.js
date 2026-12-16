const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");

const router = express.Router();

const EDITABLE_FIELDS = [
  "title",
  "description",
  "instructor",
  "price",
  "category",
  "enrolledStudents"
];

function pickCourseFields(body) {
  const fields = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return fields;
  }

  for (const field of EDITABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
  }

  return fields;
}

function hasValidId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

function courseNotFound(res, id) {
  return res.status(404).json({ error: `Course with ID ${id} not found` });
}

// POST /api/courses
router.post("/", async (req, res) => {
  const course = await Course.create(pickCourseFields(req.body));
  res.status(201).json(course);
});

// GET /api/courses
router.get("/", async (req, res) => {
  const courses = await Course.find().sort({ createdAt: 1, _id: 1 });
  res.json(courses);
});

// GET /api/courses/:id
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!hasValidId(id)) {
    return res.status(400).json({ error: `Invalid course ID: ${id}` });
  }

  const course = await Course.findById(id);

  if (!course) {
    return courseNotFound(res, id);
  }

  res.json(course);
});

// PUT /api/courses/:id
router.put("/:id", async (req, res) => {
  const { id } = req.params;

  if (!hasValidId(id)) {
    return res.status(400).json({ error: `Invalid course ID: ${id}` });
  }

  const updates = pickCourseFields(req.body);

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error: "Provide at least one field to update.",
      allowedFields: EDITABLE_FIELDS
    });
  }

  const course = await Course.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true
  });

  if (!course) {
    return courseNotFound(res, id);
  }

  res.json(course);
});

// DELETE /api/courses/:id
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!hasValidId(id)) {
    return res.status(400).json({ error: `Invalid course ID: ${id}` });
  }

  const course = await Course.findByIdAndDelete(id);

  if (!course) {
    return courseNotFound(res, id);
  }

  res.json({ message: "Course deleted successfully", course });
});

module.exports = router;
