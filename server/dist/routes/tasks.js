"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const taskService_1 = require("../services/taskService");
const router = (0, express_1.Router)();
router.get("/", async (_req, res) => {
    const tasks = await (0, taskService_1.listTasksWithState)();
    res.json(tasks);
});
router.post("/", async (req, res) => {
    const { title, description, frequencyDays, rotation } = req.body;
    if (!title || !frequencyDays) {
        return res.status(400).json({ error: "title and frequencyDays are required" });
    }
    const task = await (0, taskService_1.createTask)({ title, description, frequencyDays: Number(frequencyDays), rotation });
    res.status(201).json(task);
});
router.patch("/:id", async (req, res) => {
    const updated = await (0, taskService_1.updateTask)(req.params.id, req.body ?? {});
    if (!updated)
        return res.status(404).json({ error: "not found" });
    res.json(updated);
});
router.delete("/:id", async (req, res) => {
    const removed = await (0, taskService_1.removeTask)(req.params.id);
    if (!removed)
        return res.status(404).json({ error: "not found" });
    res.status(204).send();
});
router.post("/:id/complete", async (req, res) => {
    try {
        const completed = await (0, taskService_1.completeTask)(req.params.id);
        if (!completed)
            return res.status(404).json({ error: "not found" });
        res.json(completed);
    }
    catch (err) {
        res.status(400).json({ error: err.message ?? "unable to complete task" });
    }
});
exports.default = router;
