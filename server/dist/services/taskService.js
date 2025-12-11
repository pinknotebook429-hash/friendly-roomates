"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTasks = listTasks;
exports.getTask = getTask;
exports.createTask = createTask;
exports.updateTask = updateTask;
exports.removeTask = removeTask;
exports.computeTaskState = computeTaskState;
exports.listTasksWithState = listTasksWithState;
exports.completeTask = completeTask;
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const fileStore_1 = require("../utils/fileStore");
const roommateService_1 = require("./roommateService");
const DATA_ROOT = process.env.DATA_DIR_PATH ?? path_1.default.resolve(process.cwd(), "data");
const TASKS_DIR = path_1.default.join(DATA_ROOT, "tasks");
async function listTasks() {
    const files = await (0, fileStore_1.listJsonFiles)(TASKS_DIR);
    const tasks = [];
    for (const file of files) {
        const data = await (0, fileStore_1.readJsonFile)(file);
        if (data)
            tasks.push(data);
    }
    return tasks;
}
async function getTask(id) {
    const file = path_1.default.join(TASKS_DIR, `${id}.json`);
    return (0, fileStore_1.readJsonFile)(file);
}
async function createTask(input) {
    const roommates = await (0, roommateService_1.listRoommates)();
    const rotation = (input.rotation ?? roommates.map((r) => r.id)).filter(Boolean);
    const assigneeId = rotation[0];
    const task = {
        id: (0, uuid_1.v4)(),
        title: input.title,
        description: input.description,
        frequencyDays: input.frequencyDays,
        assigneeId,
        rotation,
        lastCompleted: undefined
    };
    const file = path_1.default.join(TASKS_DIR, `${task.id}.json`);
    await (0, fileStore_1.writeJsonFile)(file, task);
    return task;
}
async function updateTask(id, updates) {
    const existing = await getTask(id);
    if (!existing)
        return null;
    const rotation = updates.rotation ?? existing.rotation;
    const updated = {
        ...existing,
        ...updates,
        rotation
    };
    const file = path_1.default.join(TASKS_DIR, `${id}.json`);
    await (0, fileStore_1.writeJsonFile)(file, updated);
    return updated;
}
async function removeTask(id) {
    const file = path_1.default.join(TASKS_DIR, `${id}.json`);
    const existing = await (0, fileStore_1.readJsonFile)(file);
    if (!existing)
        return false;
    await (0, fileStore_1.deleteFile)(file);
    return true;
}
function computeTaskState(task, roommates) {
    const now = new Date();
    const lastCompleted = task.lastCompleted ? new Date(task.lastCompleted) : null;
    const dueDate = lastCompleted
        ? new Date(lastCompleted.getTime() + task.frequencyDays * 24 * 60 * 60 * 1000)
        : now;
    const overdueMs = now.getTime() - dueDate.getTime();
    const overdueDays = Math.max(0, Math.floor(overdueMs / (24 * 60 * 60 * 1000)));
    const isOverdue = overdueDays > 0;
    const angryLevel = isOverdue ? Math.min(3, 1 + Math.floor(overdueDays / Math.max(1, task.frequencyDays))) : 0;
    const rotation = task.rotation.filter((id) => roommates.some((r) => r.id === id));
    return {
        ...task,
        rotation,
        dueDate: dueDate.toISOString(),
        isOverdue,
        overdueDays,
        angryLevel
    };
}
async function listTasksWithState() {
    const [tasks, roommates] = await Promise.all([listTasks(), (0, roommateService_1.listRoommates)()]);
    return tasks.map((task) => computeTaskState(task, roommates));
}
async function completeTask(id) {
    const [task, roommates] = await Promise.all([getTask(id), (0, roommateService_1.listRoommates)()]);
    if (!task)
        return null;
    const rotation = (task.rotation.length ? task.rotation : roommates.map((r) => r.id)).filter((rid) => roommates.some((r) => r.id === rid));
    if (!rotation.length)
        throw new Error("No roommates available to assign this task.");
    const currentIndex = task.assigneeId ? rotation.indexOf(task.assigneeId) : -1;
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % rotation.length : 0;
    const nextAssigneeId = rotation[nextIndex];
    const updated = {
        ...task,
        assigneeId: nextAssigneeId,
        rotation,
        lastCompleted: new Date().toISOString()
    };
    const file = path_1.default.join(TASKS_DIR, `${id}.json`);
    await (0, fileStore_1.writeJsonFile)(file, updated);
    return computeTaskState(updated, roommates);
}
