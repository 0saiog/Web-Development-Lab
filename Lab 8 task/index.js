const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const posts = [];
let nextPostId = 1;

function findPost(id) {
  return posts.find((post) => post.id === Number(id));
}

function readString(value) {
  return typeof value === "string" ? value.trim() : "";
}

app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

app.post("/posts", (req, res) => {
  const name = readString(req.body && req.body.name);
  const content = readString(req.body && req.body.content);

  if (!name || !content) {
    return res.status(400).json({ error: "Both 'name' and 'content' are required." });
  }

  const post = {
    id: nextPostId++,
    name,
    content,
    comments: []
  };

  console.log(`Adding this new post ${JSON.stringify(post)}`);
  posts.push(post);
  res.status(201).json(post);
});

app.get("/posts", (req, res) => {
  res.json(posts);
});

app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);

  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }

  res.json(post);
});

app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);

  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }

  const comment = readString(req.body && req.body.comment);

  if (!comment) {
    return res.status(400).json({ error: "'comment' is required." });
  }

  const newComment = {
    id: post.comments.length + 1,
    comment
  };

  console.log(`Adding comment to post ${req.params.id}: ${JSON.stringify(newComment)}`);
  post.comments.push(newComment);
  res.status(201).json(newComment);
});

app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);

  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }

  res.json(post.comments);
});

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
