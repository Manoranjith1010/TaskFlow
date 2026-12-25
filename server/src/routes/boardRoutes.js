import express from "express";
import Board from "../models/Board.js";
import Task from "../models/Task.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const boards = await Board.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] }).sort("-createdAt");
    res.json(boards);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    if (!req.body.title?.trim()) return res.status(400).json({ message: "Board title is required" });
    const board = await Board.create({ title: req.body.title, description: req.body.description || "", owner: req.user._id, members: [req.user._id] });
    res.status(201).json(board);
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.user._id }, { members: req.user._id }] });
    if (!board) return res.status(404).json({ message: "Board not found" });
    res.json(board);
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const board = await Board.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { title: req.body.title, description: req.body.description },
      { new: true, runValidators: true }
    );
    if (!board) return res.status(404).json({ message: "Board not found or you are not the owner" });
    res.json(board);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const board = await Board.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!board) return res.status(404).json({ message: "Board not found or you are not the owner" });
    await Task.deleteMany({ board: board._id });
    res.status(204).send();
  } catch (error) { next(error); }
});

export default router;
