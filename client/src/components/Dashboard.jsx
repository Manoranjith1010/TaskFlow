import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const columns = [
  { id: "todo", title: "To do", color: "bg-slate-400" },
  { id: "in-progress", title: "In progress", color: "bg-amber-400" },
  { id: "done", title: "Done", color: "bg-emerald-500" }
];

export default function Dashboard() {
  const { user, logout, request } = useAuth();
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [boardTitle, setBoardTitle] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    request("/boards").then((data) => {
      setBoards(data);
      setSelectedBoard((current) => current || data[0] || null);
    }).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!selectedBoard) return;
    request(`/tasks?board=${selectedBoard._id}`).then(setTasks).catch((err) => setError(err.message));
  }, [selectedBoard]);

  const createBoard = async (event) => {
    event.preventDefault();
    if (!boardTitle.trim()) return;
    try {
      const board = await request("/boards", { method: "POST", body: JSON.stringify({ title: boardTitle }) });
      setBoards((items) => [board, ...items]);
      setSelectedBoard(board);
      setBoardTitle("");
    } catch (err) { setError(err.message); }
  };

  const createTask = async (event) => {
    event.preventDefault();
    if (!selectedBoard || !taskTitle.trim()) return;
    try {
      const task = await request("/tasks", { method: "POST", body: JSON.stringify({ board: selectedBoard._id, title: taskTitle, status: "todo" }) });
      setTasks((items) => [task, ...items]);
      setTaskTitle("");
    } catch (err) { setError(err.message); }
  };

  const moveTask = async (task, status) => {
    const updated = await request(`/tasks/${task._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    setTasks((items) => items.map((item) => item._id === updated._id ? updated : item));
  };

  const deleteTask = async (task) => {
    await request(`/tasks/${task._id}`, { method: "DELETE" });
    setTasks((items) => items.filter((item) => item._id !== task._id));
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-violet font-bold text-white">T</div>
          <span className="text-lg font-bold">TaskFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-600 sm:block">{user.name}</span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">Log out</button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={createBoard} className="flex flex-1 gap-2">
            <input value={boardTitle} onChange={(e) => setBoardTitle(e.target.value)} placeholder="New board name" className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-violet" />
            <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Create board</button>
          </form>
          {selectedBoard && (
            <form onSubmit={createTask} className="flex gap-2">
              <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="New task" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-violet sm:w-64" />
              <button className="rounded-lg bg-violet px-4 py-2 text-sm font-semibold text-white">Add</button>
            </form>
          )}
        </div>

        {boards.length > 0 && (
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {boards.map((board) => (
              <button key={board._id} onClick={() => setSelectedBoard(board)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${selectedBoard?._id === board._id ? "bg-violet text-white" : "border border-slate-200 bg-white text-slate-600"}`}>
                {board.title}
              </button>
            ))}
          </div>
        )}

        {selectedBoard ? (
          <div className="grid gap-4 md:grid-cols-3">
            {columns.map((column) => {
              const items = tasks.filter((task) => task.status === column.id);
              return (
                <section key={column.id} className="min-h-64 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <span className={`h-2.5 w-2.5 rounded-full ${column.color}`} />
                    <h2 className="font-semibold">{column.title}</h2>
                    <span className="ml-auto rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">{items.length}</span>
                  </div>
                  <div className="space-y-3">
                    {items.map((task) => (
                      <article key={task._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold">{task.title}</h3>
                          <button onClick={() => deleteTask(task)} title="Delete task" className="text-slate-400 hover:text-red-500">×</button>
                        </div>
                        {task.description && <p className="mt-2 text-sm text-slate-500">{task.description}</p>}
                        <select value={task.status} onChange={(e) => moveTask(task, e.target.value)} className="mt-3 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600">
                          {columns.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
                        </select>
                      </article>
                    ))}
                    {items.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No tasks yet</p>}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="grid min-h-72 place-items-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-500">
            Create a board to start managing tasks.
          </div>
        )}
      </div>
    </div>
  );
}
