import type { Roommate, Task, TaskWithState } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body.error ?? res.statusText;
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function fetchRoommates(): Promise<Roommate[]> {
  const res = await fetch(`${API_BASE}/roommates`);
  return handleResponse<Roommate[]>(res);
}

export async function fetchTasks(): Promise<TaskWithState[]> {
  const res = await fetch(`${API_BASE}/tasks`);
  return handleResponse<TaskWithState[]>(res);
}

export async function createRoommate(payload: Pick<Roommate, "name" | "color">): Promise<Roommate> {
  const res = await fetch(`${API_BASE}/roommates`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return handleResponse<Roommate>(res);
}

export async function createTask(payload: Pick<Task, "title" | "description" | "frequencyDays">): Promise<Task> {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return handleResponse<Task>(res);
}

export async function completeTask(taskId: string): Promise<TaskWithState> {
  const res = await fetch(`${API_BASE}/tasks/${taskId}/complete`, {
    method: "POST"
  });
  return handleResponse<TaskWithState>(res);
}

