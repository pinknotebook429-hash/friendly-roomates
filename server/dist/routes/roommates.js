"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const roommateService_1 = require("../services/roommateService");
const router = (0, express_1.Router)();
router.get("/", async (_req, res) => {
    const roommates = await (0, roommateService_1.listRoommates)();
    res.json(roommates);
});
router.post("/", async (req, res) => {
    const { name, color } = req.body;
    if (!name) {
        return res.status(400).json({ error: "name is required" });
    }
    const roommate = await (0, roommateService_1.createRoommate)({ name, color });
    res.status(201).json(roommate);
});
router.patch("/:id", async (req, res) => {
    const updated = await (0, roommateService_1.updateRoommate)(req.params.id, req.body ?? {});
    if (!updated)
        return res.status(404).json({ error: "not found" });
    res.json(updated);
});
router.delete("/:id", async (req, res) => {
    const removed = await (0, roommateService_1.removeRoommate)(req.params.id);
    if (!removed)
        return res.status(404).json({ error: "not found" });
    res.status(204).send();
});
exports.default = router;
