import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

/* ================== CONNECT DB ================== */
mongoose.connect("mongodb://127.0.0.1:27017/systemDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error", err));

/* ================== SCHEMAS ================== */

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  role: String,
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: String,
  status: { type: String, default: "pending" },
  assignedTo: String,
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Task = mongoose.model("Task", taskSchema);

/* ================== USERS API ================== */

// GET users
app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// ADD user
app.post("/api/users", async (req, res) => {
  const user = await User.create(req.body);
  res.json(user);
});

/* ================== TASKS API ================== */

// GET tasks
app.get("/api/tasks", async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// ADD task
app.post("/api/tasks", async (req, res) => {
  const task = await Task.create(req.body);
  res.json(task);
});

// UPDATE task
app.put("/api/tasks/:id", async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(task);
});

// DELETE task
app.delete("/api/tasks/:id", async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "deleted" });
});

/* ================== START SERVER ================== */
app.listen(5000, () => console.log("🚀 Server running on port 5000"));