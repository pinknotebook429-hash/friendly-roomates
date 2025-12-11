import { Router } from "express";
import { completeTask, createTask, listTasksWithState, removeTask, updateTask } from "../services/taskService";

const router = Router();

router.get("/", async (_req, res) => {
  const tasks = await listTasksWithState();
  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { title, description, frequencyDays, rotation } = req.body;
  if (!title || !frequencyDays) {
    return res.status(400).json({ error: "title and frequencyDays are required" });
  }
  const task = await createTask({ title, description, frequencyDays: Number(frequencyDays), rotation });
  res.status(201).json(task);
});

router.patch("/:id", async (req, res) => {
  const updated = await updateTask(req.params.id, req.body ?? {});
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const removed = await removeTask(req.params.id);
  if (!removed) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

router.post("/:id/complete", async (req, res) => {
  try {
    const completed = await completeTask(req.params.id);
    if (!completed) return res.status(404).json({ error: "not found" });
    res.json(completed);
  } catch (err: any) {
    res.status(400).json({ error: err.message ?? "unable to complete task" });
  }
});

export default router;

