import express from "express";
import Board from "../models/Board.js";
import Task from "../models/Task.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

async function ensureBoardAccess(boardId, userId) {
  return Board.findOne({ _id: boardId, $or: [{ owner: userId }, { members: userId }] });
}

router.get("/", async (req, res, next) => {
  try {
    if (!req.query.board) return res.status(400).json({ message: "board query parameter is required" });
    if (!(await ensureBoardAccess(req.query.board, req.user._id))) return res.status(404).json({ message: "Board not found" });
    const tasks = await Task.find({ board: req.query.board }).populate("assignee", "name email").sort("-createdAt");
    res.json(tasks);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { board, title, description, status, priority, assignee, dueDate } = req.body;
    if (!board || !title?.trim()) return res.status(400).json({ message: "Board and task title are required" });
    if (!(await ensureBoardAccess(board, req.user._id))) return res.status(404).json({ message: "Board not found" });
    const task = await Task.create({ board, title, description, status, priority, assignee: assignee || null, dueDate: dueDate || null, createdBy: req.user._id });
    res.status(201).json(await task.populate("assignee", "name email"));
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!(await ensureBoardAccess(task.board, req.user._id))) return res.status(403).json({ message: "Not authorized" });
    const updates = ["title", "description", "status", "priority", "assignee", "dueDate"];
    updates.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });
    await task.save();
    res.json(await task.populate("assignee", "name email"));
  } catch (error) { next(error); }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    if (!["todo", "in-progress", "done"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!(await ensureBoardAccess(task.board, req.user._id))) return res.status(403).json({ message: "Not authorized" });
    task.status = req.body.status;
    await task.save();
    res.json(await task.populate("assignee", "name email"));
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!(await ensureBoardAccess(task.board, req.user._id))) return res.status(403).json({ message: "Not authorized" });
    await task.deleteOne();
    res.status(204).send();
  } catch (error) { next(error); }
});

export default router;
