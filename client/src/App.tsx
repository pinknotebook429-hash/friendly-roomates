import { useEffect, useMemo, useState } from "react";
import { completeTask, createRoommate, createTask, fetchRoommates, fetchTasks } from "./api";
import type { Roommate, TaskWithState } from "./types";

const angerColors = ["#e8f5e9", "#fffbe6", "#ffe0e0", "#ffcdd2"];
type Tab = "tasks" | "manage";

export default function App() {
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [tasks, setTasks] = useState<TaskWithState[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("tasks");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roommateName, setRoommateName] = useState("");
  const [roommateColor, setRoommateColor] = useState("#6b7280");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskFrequency, setTaskFrequency] = useState(7);

  const assigneeLookup = useMemo(
    () => Object.fromEntries(roommates.map((r) => [r.id, r.name])),
    [roommates]
  );

  useEffect(() => {
    refreshData();
  }, []);

  async function refreshData() {
    try {
      setLoading(true);
      const [rm, tk] = await Promise.all([fetchRoommates(), fetchTasks()]);
      setRoommates(rm);
      setTasks(tk);
      setError(null);
    } catch (err: any) {
      setError(err.message ?? "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddRoommate(e: React.FormEvent) {
    e.preventDefault();
    if (!roommateName.trim()) return;
    try {
      await createRoommate({ name: roommateName.trim(), color: roommateColor });
      setRoommateName("");
      refreshData();
    } catch (err: any) {
      setError(err.message ?? "Unable to add roommate");
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      await createTask({
        title: taskTitle.trim(),
        description: taskDescription.trim() || undefined,
        frequencyDays: taskFrequency
      });
      setTaskTitle("");
      setTaskDescription("");
      setTaskFrequency(7);
      refreshData();
    } catch (err: any) {
      setError(err.message ?? "Unable to add task");
    }
  }

  async function handleComplete(taskId: string) {
    try {
      await completeTask(taskId);
      await refreshData(); // pull fresh due date/assignee from server
    } catch (err: any) {
      setError(err.message ?? "Unable to complete task");
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <h1>Roommate Tasks</h1>
        <p>Share chores fairly and see which tasks are getting angry.</p>
      </header>

      <div className="tabs">
        <button className={`tab ${activeTab === "tasks" ? "active" : ""}`} onClick={() => setActiveTab("tasks")}>
          Current tasks
        </button>
        <button className={`tab ${activeTab === "manage" ? "active" : ""}`} onClick={() => setActiveTab("manage")}>
          Manage tasks & roommates
        </button>
      </div>

      {error && <div className="banner error">⚠️ {error}</div>}
      {loading && <div className="banner">Loading...</div>}

      {activeTab === "tasks" && (
        <section className="card">
          <div className="section-header">
            <h2>Tasks</h2>
            <button onClick={refreshData} className="ghost">
              Refresh
            </button>
          </div>
          {!tasks.length && <p className="muted">No tasks yet.</p>}
          <div className="task-list">
            {tasks.map((task) => {
              const anger = Math.min(task.angryLevel, angerColors.length - 1);
              return (
                <div key={task.id} className="task" style={{ backgroundColor: angerColors[anger] }}>
                  <div className="task-head">
                    <div>
                      <h3>{task.title}</h3>
                      <p className="muted">{task.description || "No description"}</p>
                    </div>
                    <div className="badge">every {task.frequencyDays} day(s)</div>
                  </div>
                  <div className="task-meta">
                    <span>
                      Due {new Date(task.dueDate).toLocaleDateString()}{" "}
                      {task.isOverdue && `(${task.overdueDays} day${task.overdueDays === 1 ? "" : "s"} overdue)`}
                    </span>
                    <span>
                      Assigned to:{" "}
                      <strong>{task.assigneeId ? assigneeLookup[task.assigneeId] ?? "Unknown" : "Unassigned"}</strong>
                    </span>
                    {task.angryLevel > 0 && <span className="angry">😡 Getting angry!</span>}
                  </div>
                  <div className="task-actions">
                    <button onClick={() => handleComplete(task.id)}>Mark done & rotate</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === "manage" && (
        <div className="grid">
          <section className="card">
            <h2>Add roommate</h2>
            <form className="form" onSubmit={handleAddRoommate}>
              <label>
                Name
                <input value={roommateName} onChange={(e) => setRoommateName(e.target.value)} required />
              </label>
              <label>
                Color
                <input type="color" value={roommateColor} onChange={(e) => setRoommateColor(e.target.value)} />
              </label>
              <button type="submit">Add roommate</button>
            </form>
            <div className="chips">
              {roommates.map((r) => (
                <span key={r.id} className="chip" style={{ backgroundColor: r.color ?? "#e5e7eb" }}>
                  {r.name}
                </span>
              ))}
              {!roommates.length && <p className="muted">No roommates yet.</p>}
            </div>
          </section>

          <section className="card">
            <h2>Add task</h2>
            <form className="form" onSubmit={handleAddTask}>
              <label>
                Title
                <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required />
              </label>
              <label>
                Description
                <textarea value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} rows={3} />
              </label>
              <label>
                Days between turns
                <input
                  type="number"
                  min={1}
                  value={taskFrequency}
                  onChange={(e) => setTaskFrequency(Number(e.target.value))}
                  required
                />
              </label>
              <button type="submit" disabled={!roommates.length}>
                {roommates.length ? "Add task" : "Add roommates first"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

