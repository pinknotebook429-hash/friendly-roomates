import { describe, it, expect, beforeEach, vi } from "vitest";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { Task } from "../shared/types";

let taskService: typeof import("./taskService");
let roommateService: typeof import("./roommateService");
let dataDir: string;

beforeEach(async () => {
  vi.resetModules();
  dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "roommate-tasks-"));
  process.env.DATA_DIR_PATH = dataDir;
  await fs.mkdir(path.join(dataDir, "roommates"), { recursive: true });
  await fs.mkdir(path.join(dataDir, "tasks"), { recursive: true });
  taskService = await import("./taskService");
  roommateService = await import("./roommateService");
});

describe("computeTaskState", () => {
  it("marks overdue tasks as angry", async () => {
    const roommates = [{ id: "a", name: "Alex" }];
    const task: Task = {
      id: "t1",
      title: "Test",
      frequencyDays: 3,
      lastCompleted: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      rotation: [],
      assigneeId: "a"
    };

    const state = taskService.computeTaskState(task, roommates);
    expect(state.isOverdue).toBe(true);
    expect(state.angryLevel).toBeGreaterThanOrEqual(1);
    expect(state.overdueDays).toBeGreaterThanOrEqual(3);
  });
});

describe("completeTask rotation", () => {
  it("rotates to the next roommate", async () => {
    const alex = await roommateService.createRoommate({ name: "Alex" });
    const brie = await roommateService.createRoommate({ name: "Brie" });

    const task = await taskService.createTask({ title: "Dishes", frequencyDays: 2, rotation: [alex.id, brie.id] });
    expect(task.assigneeId).toBe(alex.id);

    const completed = await taskService.completeTask(task.id);
    expect(completed?.assigneeId).toBe(brie.id);
    expect(completed?.lastCompleted).toBeTruthy();
  });
});

