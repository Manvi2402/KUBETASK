import express from "express";
import Task from "../models/taskModel.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new task
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, status, priority, deadline, project, assignedTo } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      deadline,
      project,
      assignedTo,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
//  Create multiple tasks at once
router.post("/bulk", protect, async (req, res) => {
  try {
    const tasks = req.body; // Expecting an array of tasks
    const createdTasks = await Task.insertMany(tasks);
    res.status(201).json({
      message: `${createdTasks.length} tasks created successfully`,
      tasks: createdTasks
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

//  Get all tasks
router.get("/", protect, async (req, res) => {
  const tasks = await Task.find().populate("project").populate("assignedTo", "name email");
  res.json(tasks);
});

//  Get task by ID
router.get("/:id", protect, async (req, res) => {
  const task = await Task.findById(req.params.id).populate("project").populate("assignedTo", "name email");
  if (task) {
    res.json(task);
  } else {
    res.status(404).json({ message: "Task not found" });
  }
});

//  Update task
router.put("/:id", protect, async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: "Error updating task" });
  }
});

// Delete task
router.delete("/:id", protect, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Error deleting task" });
  }
});

export default router;
