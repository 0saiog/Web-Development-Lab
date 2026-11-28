const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const posts = [];
let nextPostId = 1;

app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

app.post("/posts", (req, res) => {
  const post = {
    id: nextPostId++,
    name: req.body["name"],
    content: req.body["content"],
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
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }
  res.json(post);
});

app.post("/posts/:id/comments", (req, res) => {
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }
  const newComment = {
    id: post.comments.length + 1,
    comment: req.body["comment"]
  };
  console.log(`Adding comment to post ${req.params.id}: ${JSON.stringify(newComment)}`);
  post.comments.push(newComment);
  res.status(201).json(newComment);
});

app.get("/posts/:id/comments", (req, res) => {
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    return res.status(404).json({ error: `Post ID ${req.params.id} not found` });
  }
  res.json(post.comments);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});