"use client";

import { FormEvent, useEffect, useState } from "react";

type ColumnId = "todo" | "progress" | "done";
type Task = { id: string; title: string; description: string; column: ColumnId };

const columns: { id: ColumnId; title: string; note: string; color: string }[] = [
  { id: "todo", title: "To do", note: "Ideas waiting to begin", color: "blue" },
  { id: "progress", title: "In progress", note: "Work currently underway", color: "amber" },
  { id: "done", title: "Done", note: "Small wins, collected", color: "emerald" },
];

const starterTasks: Task[] = [
  { id: "1", title: "Sketch the dashboard", description: "Map the key screens and the happy path.", column: "todo" },
  { id: "2", title: "Choose a type scale", description: "Find a friendly pairing for headings and body copy.", column: "todo" },
  { id: "3", title: "Build the first pass", description: "Turn the outline into a working interface.", column: "progress" },
  { id: "4", title: "Write the project brief", description: "Capture the why, who, and what in a few lines.", column: "done" },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [hydrated, setHydrated] = useState(false);
  const [addingTo, setAddingTo] = useState<ColumnId | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<ColumnId | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("bright-kanban-tasks");
    if (saved) {
      try { setTasks(JSON.parse(saved) as Task[]); } catch { window.localStorage.removeItem("bright-kanban-tasks"); }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("bright-kanban-tasks", JSON.stringify(tasks));
  }, [tasks, hydrated]);

  function addTask(event: FormEvent<HTMLFormElement>, column: ColumnId) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    if (!title) return;
    setTasks((current) => [...current, { id: crypto.randomUUID(), title, description: String(form.get("description") || "").trim(), column }]);
    event.currentTarget.reset();
    setAddingTo(null);
  }

  function moveTask(column: ColumnId) {
    if (!draggedId) return;
    setTasks((current) => current.map((task) => task.id === draggedId ? { ...task, column } : task));
    setDraggedId(null);
    setDropTarget(null);
  }

  const total = tasks.length;

  return (
    <main className="min-h-screen px-5 py-8 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">A little room to think</p>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">The work, in view.</h1>
            <p className="mt-3 max-w-lg text-base leading-7 text-slate-500">A calm place for the next right thing. Move a card when the work moves.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-500"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> {total} {total === 1 ? "card" : "cards"} on the board</div>
        </header>

        <section className="grid gap-5 lg:grid-cols-3" aria-label="Kanban board">
          {columns.map((column) => {
            const columnTasks = tasks.filter((task) => task.column === column.id);
            const isDropping = dropTarget === column.id && draggedId !== null;
            return <div key={column.id} onDragOver={(event) => { event.preventDefault(); setDropTarget(column.id); }} onDragLeave={() => setDropTarget(null)} onDrop={() => moveTask(column.id)} className={`column-${column.color} flex min-h-[31rem] flex-col border-t-4 p-4 transition-colors ${isDropping ? "bg-white shadow-[0_0_0_3px_rgba(37,99,235,0.16)]" : ""}`}>
              <div className="mb-5 flex items-start justify-between gap-3"><div><h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{column.title}</h2><p className="mt-1 text-sm text-slate-500">{column.note}</p></div><span className="count-badge">{columnTasks.length}</span></div>
              <div className="flex flex-1 flex-col gap-3">
                {columnTasks.map((task) => <article key={task.id} draggable onDragStart={() => setDraggedId(task.id)} onDragEnd={() => { setDraggedId(null); setDropTarget(null); }} className={`task-card group cursor-grab border border-slate-200 bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.05)] active:cursor-grabbing ${draggedId === task.id ? "opacity-40" : ""}`}><div className="flex items-start justify-between gap-3"><h3 className="font-semibold leading-6 text-slate-800">{task.title}</h3><button type="button" aria-label={`Delete ${task.title}`} onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))} className="delete-button opacity-60 transition-opacity hover:opacity-100">x</button></div>{task.description && <p className="mt-2 text-sm leading-6 text-slate-500">{task.description}</p>}</article>)}
                {columnTasks.length === 0 && <div className="flex flex-1 items-center justify-center border border-dashed border-slate-300 px-6 text-center text-sm text-slate-400">Drop a card here</div>}
              </div>
              {addingTo === column.id ? <form onSubmit={(event) => addTask(event, column.id)} className="mt-4 border border-slate-200 bg-white p-3 shadow-sm"><input name="title" autoFocus required placeholder="What needs doing?" className="w-full border-b border-slate-200 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500" /><textarea name="description" placeholder="A short note (optional)" rows={2} className="mt-2 w-full resize-none text-sm leading-5 outline-none placeholder:text-slate-400" /><div className="mt-2 flex gap-2"><button type="submit" className="primary-button">Add card</button><button type="button" onClick={() => setAddingTo(null)} className="secondary-button">Cancel</button></div></form> : <button type="button" onClick={() => setAddingTo(column.id)} className="add-button mt-4">+ Add card</button>}
            </div>;
          })}
        </section>
        <p className="mt-7 text-center text-xs uppercase tracking-[0.16em] text-slate-400">Drag cards between columns to keep the board honest</p>
      </div>
    </main>
  );
}
