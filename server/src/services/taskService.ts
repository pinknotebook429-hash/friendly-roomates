import path from "path";
import { v4 as uuid } from "uuid";
import { Roommate, Task, TaskWithState } from "../shared/types";
import { deleteFile, listJsonFiles, readJsonFile, writeJsonFile } from "../utils/fileStore";
import { listRoommates } from "./roommateService";

const DATA_ROOT = process.env.DATA_DIR_PATH ?? path.resolve(process.cwd(), "data");
const TASKS_DIR = path.join(DATA_ROOT, "tasks");

export interface TaskInput {
  title: string;
  description?: string;
  frequencyDays: number;
  rotation?: string[];
}

export async function listTasks(): Promise<Task[]> {
  const files = await listJsonFiles(TASKS_DIR);
  const tasks: Task[] = [];
  for (const file of files) {
    const data = await readJsonFile<Task>(file);
    if (data) tasks.push(data);
  }
  return tasks;
}

export async function getTask(id: string): Promise<Task | null> {
  const file = path.join(TASKS_DIR, `${id}.json`);
  return readJsonFile<Task>(file);
}

export async function createTask(input: TaskInput): Promise<Task> {
  const roommates = await listRoommates();
  const rotation = (input.rotation ?? roommates.map((r) => r.id)).filter(Boolean);
  const assigneeId = rotation[0];
  const task: Task = {
    id: uuid(),
    title: input.title,
    description: input.description,
    frequencyDays: input.frequencyDays,
    assigneeId,
    rotation,
    lastCompleted: undefined
  };
  const file = path.join(TASKS_DIR, `${task.id}.json`);
  await writeJsonFile(file, task);
  return task;
}

export async function updateTask(id: string, updates: Partial<TaskInput>): Promise<Task | null> {
  const existing = await getTask(id);
  if (!existing) return null;
  const rotation = updates.rotation ?? existing.rotation;
  const updated: Task = {
    ...existing,
    ...updates,
    rotation
  };
  const file = path.join(TASKS_DIR, `${id}.json`);
  await writeJsonFile(file, updated);
  return updated;
}

export async function removeTask(id: string): Promise<boolean> {
  const file = path.join(TASKS_DIR, `${id}.json`);
  const existing = await readJsonFile<Task>(file);
  if (!existing) return false;
  await deleteFile(file);
  return true;
}

export function computeTaskState(task: Task, roommates: Roommate[]): TaskWithState {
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

export async function listTasksWithState(): Promise<TaskWithState[]> {
  const [tasks, roommates] = await Promise.all([listTasks(), listRoommates()]);
  return tasks.map((task) => computeTaskState(task, roommates));
}

export async function completeTask(id: string): Promise<TaskWithState | null> {
  const [task, roommates] = await Promise.all([getTask(id), listRoommates()]);
  if (!task) return null;
  const rotation = (task.rotation.length ? task.rotation : roommates.map((r) => r.id)).filter((rid) =>
    roommates.some((r) => r.id === rid)
  );
  if (!rotation.length) throw new Error("No roommates available to assign this task.");

  const currentIndex = task.assigneeId ? rotation.indexOf(task.assigneeId) : -1;
  const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % rotation.length : 0;
  const nextAssigneeId = rotation[nextIndex];

  const updated: Task = {
    ...task,
    assigneeId: nextAssigneeId,
    rotation,
    lastCompleted: new Date().toISOString()
  };
  const file = path.join(TASKS_DIR, `${id}.json`);
  await writeJsonFile(file, updated);
  return computeTaskState(updated, roommates);
}

