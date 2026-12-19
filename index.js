const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in JSON body parser
app.use(express.json());

// Sample in-memory store (replace with PostgreSQL, MongoDB, SQLite, etc.)
let notes = [
  { id: 1, title: "First note", content: "Express 5 REST API" },
  { id: 2, title: "Second note", content: "Another note" }
];
let nextId = 2;

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET /api/notes - List all notes
app.get("/api/notes", (req, res) => {
  res.json({ data: notes });
});

// GET /api/notes/:id - Fetch a single note
app.get("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }
  res.json({ data: note });
});

// POST /api/notes - Create a note
app.post("/api/notes", (req, res) => {
  const { title, content } = req.body ?? {};
  if (!title || typeof title !== "string") {
    return res.status(400).json({ error: "title is required" });
  }

  const note = {
    id: nextId++,
    title: title.trim(),
    content: typeof content === "string" ? content : "",
  };
  notes.push(note);

  res.status(201).json({ data: note });
});

// PATCH /api/notes/:id - Partial update
app.patch("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  if (req.body?.title !== undefined) note.title = String(req.body.title).trim();
  if (req.body?.content !== undefined) note.content = String(req.body.content);

  res.json({ data: note });
});

// DELETE /api/notes/:id - Delete a note
app.delete("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = notes.some((n) => n.id === id);

  if (!exists) {
    return res.status(404).json({ error: "Note not found" });
  }

  notes = notes.filter((n) => n.id !== id);
  res.status(204).send();
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Centralized error handler (4 args required by Express)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: status === 500 ? "Internal server error" : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});