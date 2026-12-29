const { before, after, beforeEach, describe, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { app } = require("../server");
const Course = require("../models/Course");

let mongoServer;
let httpServer;
let baseUrl;

const sampleCourse = {
  title: "The Complete Web Development Bootcamp",
  description: "Learn HTML, CSS, JavaScript, Node.js, and MongoDB from scratch.",
  instructor: "Angela Yu",
  price: 19.99,
  category: "Web Development"
};

async function request(method, path, body) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" }
  };

  if (body !== undefined) {
    options.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const response = await fetch(`${baseUrl}${path}`, options);
  const payload = await response.json();

  return { status: response.status, body: payload };
}

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  await new Promise((resolve) => {
    httpServer = app.listen(0, "127.0.0.1", resolve);
  });

  baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    httpServer.close((error) => (error ? reject(error) : resolve()));
  });
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Course.deleteMany({});
});

describe("Course Management API", () => {
  test("GET / returns API information", async () => {
    const { status, body } = await request("GET", "/");

    assert.equal(status, 200);
    assert.equal(body.message, "Course Management API");
    assert.equal(body.resources.courses, "/api/courses");
  });

  test("POST /api/courses creates a course with default enrolledStudents", async () => {
    const { status, body } = await request("POST", "/api/courses", sampleCourse);

    assert.equal(status, 201);
    assert.ok(body._id);
    assert.equal(body.title, sampleCourse.title);
    assert.equal(body.description, sampleCourse.description);
    assert.equal(body.instructor, sampleCourse.instructor);
    assert.equal(body.price, sampleCourse.price);
    assert.equal(body.category, sampleCourse.category);
    assert.equal(body.enrolledStudents, 0);
    assert.ok(body.createdAt);
    assert.ok(body.updatedAt);

    const saved = await Course.findById(body._id);
    assert.ok(saved);
    assert.equal(saved.title, sampleCourse.title);
  });

  test("GET /api/courses returns all courses", async () => {
    await Course.create([
      sampleCourse,
      {
        title: "Graphic Design Masterclass",
        description: "Design logos, branding, and social media graphics.",
        instructor: "Lindsay Marsh",
        price: 24.99,
        category: "Design",
        enrolledStudents: 120
      }
    ]);

    const { status, body } = await request("GET", "/api/courses");

    assert.equal(status, 200);
    assert.equal(body.length, 2);
    assert.equal(body[0].title, sampleCourse.title);
    assert.equal(body[1].title, "Graphic Design Masterclass");
    assert.equal(body[1].enrolledStudents, 120);
  });

  test("GET /api/courses/:id returns a single course", async () => {
    const created = await Course.create(sampleCourse);

    const { status, body } = await request("GET", `/api/courses/${created._id}`);

    assert.equal(status, 200);
    assert.equal(body._id, created._id.toString());
    assert.equal(body.title, sampleCourse.title);
  });

  test("GET /api/courses/:id handles invalid and missing IDs", async () => {
    const invalid = await request("GET", "/api/courses/not-an-id");
    assert.equal(invalid.status, 400);
    assert.match(invalid.body.error, /Invalid course ID/);

    const missingId = new mongoose.Types.ObjectId();
    const missing = await request("GET", `/api/courses/${missingId}`);
    assert.equal(missing.status, 404);
    assert.match(missing.body.error, /not found/);
  });

  test("PUT /api/courses/:id updates a course", async () => {
    const created = await Course.create(sampleCourse);

    const { status, body } = await request("PUT", `/api/courses/${created._id}`, {
      price: 14.99,
      category: "Marketing",
      enrolledStudents: 250,
      unknownField: "should be ignored"
    });

    assert.equal(status, 200);
    assert.equal(body.price, 14.99);
    assert.equal(body.category, "Marketing");
    assert.equal(body.enrolledStudents, 250);
    assert.equal(body.title, sampleCourse.title);
    assert.equal(body.unknownField, undefined);

    const saved = await Course.findById(created._id);
    assert.equal(saved.price, 14.99);
    assert.equal(saved.enrolledStudents, 250);
  });

  test("PUT /api/courses/:id handles invalid data and missing courses", async () => {
    const created = await Course.create(sampleCourse);

    const invalidBody = await request("PUT", `/api/courses/${created._id}`, {});
    assert.equal(invalidBody.status, 400);
    assert.match(invalidBody.body.error, /at least one field/);

    const invalidPrice = await request("PUT", `/api/courses/${created._id}`, {
      price: -5
    });
    assert.equal(invalidPrice.status, 400);
    assert.equal(invalidPrice.body.error, "Validation failed");
    assert.ok(invalidPrice.body.details.includes("Price cannot be negative"));

    const missingId = new mongoose.Types.ObjectId();
    const missing = await request("PUT", `/api/courses/${missingId}`, {
      price: 10
    });
    assert.equal(missing.status, 404);

    const invalidId = await request("PUT", "/api/courses/not-an-id", {
      price: 10
    });
    assert.equal(invalidId.status, 400);
  });

  test("DELETE /api/courses/:id deletes a course", async () => {
    const created = await Course.create(sampleCourse);

    const { status, body } = await request("DELETE", `/api/courses/${created._id}`);

    assert.equal(status, 200);
    assert.equal(body.message, "Course deleted successfully");
    assert.equal(body.course._id, created._id.toString());

    const deleted = await Course.findById(created._id);
    assert.equal(deleted, null);

    const secondDelete = await request("DELETE", `/api/courses/${created._id}`);
    assert.equal(secondDelete.status, 404);

    const invalidId = await request("DELETE", "/api/courses/not-an-id");
    assert.equal(invalidId.status, 400);
  });

  test("POST /api/courses validates required fields and numeric minimums", async () => {
    const missing = await request("POST", "/api/courses", {
      title: "   ",
      price: 10
    });

    assert.equal(missing.status, 400);
    assert.equal(missing.body.error, "Validation failed");
    assert.ok(missing.body.details.includes("Title is required"));
    assert.ok(missing.body.details.includes("Description is required"));
    assert.ok(missing.body.details.includes("Instructor name is required"));
    assert.ok(missing.body.details.includes("Category is required"));

    const negative = await request("POST", "/api/courses", {
      ...sampleCourse,
      price: -1,
      enrolledStudents: -10
    });

    assert.equal(negative.status, 400);
    assert.ok(negative.body.details.includes("Price cannot be negative"));
    assert.ok(
      negative.body.details.includes("Enrolled students cannot be negative")
    );
  });

  test("malformed JSON and unknown routes return JSON errors", async () => {
    const malformed = await request("POST", "/api/courses", "{ bad json");
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error, "Invalid JSON body");

    const unknown = await request("GET", "/api/unknown");
    assert.equal(unknown.status, 404);
    assert.match(unknown.body.error, /Route GET \/api\/unknown not found/);
  });

  test("full CRUD flow with sample data", async () => {
    const created = await request("POST", "/api/courses", sampleCourse);
    assert.equal(created.status, 201);
    const id = created.body._id;

    const listed = await request("GET", "/api/courses");
    assert.equal(listed.status, 200);
    assert.ok(listed.body.some((course) => course._id === id));

    const updated = await request("PUT", `/api/courses/${id}`, {
      price: 0,
      enrolledStudents: 42
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.price, 0);
    assert.equal(updated.body.enrolledStudents, 42);

    const fetched = await request("GET", `/api/courses/${id}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.enrolledStudents, 42);

    const removed = await request("DELETE", `/api/courses/${id}`);
    assert.equal(removed.status, 200);

    const gone = await request("GET", `/api/courses/${id}`);
    assert.equal(gone.status, 404);
  });
});
