import { Router } from "express";
import { createRoommate, listRoommates, removeRoommate, updateRoommate } from "../services/roommateService";

const router = Router();

router.get("/", async (_req, res) => {
  const roommates = await listRoommates();
  res.json(roommates);
});

router.post("/", async (req, res) => {
  const { name, color } = req.body;
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  const roommate = await createRoommate({ name, color });
  res.status(201).json(roommate);
});

router.patch("/:id", async (req, res) => {
  const updated = await updateRoommate(req.params.id, req.body ?? {});
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const removed = await removeRoommate(req.params.id);
  if (!removed) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

export default router;

