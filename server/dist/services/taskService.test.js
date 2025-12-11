"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const fs_1 = require("fs");
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
let taskService;
let roommateService;
let dataDir;
(0, vitest_1.beforeEach)(async () => {
    vitest_1.vi.resetModules();
    dataDir = await fs_1.promises.mkdtemp(path_1.default.join(os_1.default.tmpdir(), "roommate-tasks-"));
    process.env.DATA_DIR_PATH = dataDir;
    await fs_1.promises.mkdir(path_1.default.join(dataDir, "roommates"), { recursive: true });
    await fs_1.promises.mkdir(path_1.default.join(dataDir, "tasks"), { recursive: true });
    taskService = await Promise.resolve().then(() => __importStar(require("./taskService")));
    roommateService = await Promise.resolve().then(() => __importStar(require("./roommateService")));
});
(0, vitest_1.describe)("computeTaskState", () => {
    (0, vitest_1.it)("marks overdue tasks as angry", async () => {
        const roommates = [{ id: "a", name: "Alex" }];
        const task = {
            id: "t1",
            title: "Test",
            frequencyDays: 3,
            lastCompleted: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            rotation: [],
            assigneeId: "a"
        };
        const state = taskService.computeTaskState(task, roommates);
        (0, vitest_1.expect)(state.isOverdue).toBe(true);
        (0, vitest_1.expect)(state.angryLevel).toBeGreaterThanOrEqual(1);
        (0, vitest_1.expect)(state.overdueDays).toBeGreaterThanOrEqual(3);
    });
});
(0, vitest_1.describe)("completeTask rotation", () => {
    (0, vitest_1.it)("rotates to the next roommate", async () => {
        const alex = await roommateService.createRoommate({ name: "Alex" });
        const brie = await roommateService.createRoommate({ name: "Brie" });
        const task = await taskService.createTask({ title: "Dishes", frequencyDays: 2, rotation: [alex.id, brie.id] });
        (0, vitest_1.expect)(task.assigneeId).toBe(alex.id);
        const completed = await taskService.completeTask(task.id);
        (0, vitest_1.expect)(completed?.assigneeId).toBe(brie.id);
        (0, vitest_1.expect)(completed?.lastCompleted).toBeTruthy();
    });
});
