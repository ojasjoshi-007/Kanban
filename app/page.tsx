"use client";

import { FormEvent, useEffect, useState } from "react";

type ColumnId = "todo" | "progress" | "done";
type Task = { id: string; title: string; description: string; column: ColumnId };
type Column = { id: ColumnId; title: string; color: string };

const initialColumns: Column[] = [
  { id: "todo", title: "To do", color: "blue" },
  { id: "progress", title: "In progress", color: "amber" },
  { id: "done", title: "Done", color: "emerald" },
];

const starterTasks: Task[] = [
  { id: "1", title: "Sketch the dashboard", description: "Map the key screens and the happy path.", column: "todo" },
  { id: "2", title: "Choose a type scale", description: "Find a friendly pairing for headings and body copy.", column: "todo" },
  { id: "3", title: "Build the first pass", description: "Turn the outline into a working interface.", column: "progress" },
  { id: "4", title: "Write the project brief", description: "Capture the why, who, and what in a few lines.", column: "done" },
];

export default function Home() {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [hydrated, setHydrated] = useState(false);
  const [addingTo, setAddingTo] = useState<ColumnId | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<ColumnId | null>(null);
  const [dropBeforeId, setDropBeforeId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("bright-kanban-tasks");
    if (saved) {
      try { setTasks(JSON.parse(saved) as Task[]); } catch { window.localStorage.removeItem("bright-kanban-tasks"); }
    }
    const savedColumns = window.localStorage.getItem("bright-kanban-columns");
    if (savedColumns) {
      try {
        const parsedColumns = JSON.parse(savedColumns) as Column[];
        if (parsedColumns.length === initialColumns.length && parsedColumns.every((column) => initialColumns.some((initialColumn) => initialColumn.id === column.id))) {
          setColumns(parsedColumns);
        }
      } catch { window.localStorage.removeItem("bright-kanban-columns"); }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("bright-kanban-tasks", JSON.stringify(tasks));
  }, [tasks, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("bright-kanban-columns", JSON.stringify(columns));
  }, [columns, hydrated]);

  function addTask(event: FormEvent<HTMLFormElement>, column: ColumnId) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    if (!title) return;
    setTasks((current) => [...current, { id: crypto.randomUUID(), title, description: String(form.get("description") || "").trim(), column }]);
    event.currentTarget.reset();
    setAddingTo(null);
  }

  function clearDragState() {
    setDraggedId(null);
    setDropTarget(null);
    setDropBeforeId(null);
  }

  function moveTask(column: ColumnId, beforeId?: string) {
    if (!draggedId) return;
    setTasks((current) => {
      const draggedTask = current.find((task) => task.id === draggedId);
      if (!draggedTask || draggedId === beforeId) return current;

      const remaining = current.filter((task) => task.id !== draggedId);
      const movedTask = { ...draggedTask, column };
      const insertionIndex = beforeId
        ? remaining.findIndex((task) => task.id === beforeId)
        : -1;

      if (insertionIndex === -1) {
        const lastTaskInColumn = remaining.reduce((lastIndex, task, index) => task.column === column ? index : lastIndex, -1);
        remaining.splice(lastTaskInColumn + 1, 0, movedTask);
      } else {
        remaining.splice(insertionIndex, 0, movedTask);
      }
      return remaining;
    });
    clearDragState();
  }

  function deleteTask(id: string) {
    setDeletingId(id);
    window.setTimeout(() => {
      setTasks((current) => current.filter((task) => task.id !== id));
      setDeletingId(null);
    }, 180);
  }

  function renameColumn(id: ColumnId, title: string) {
    const nextTitle = title.trim() || initialColumns.find((column) => column.id === id)?.title;
    if (!nextTitle) return;
    setColumns((current) => current.map((column) => column.id === id ? { ...column, title: nextTitle } : column));
  }

  return (
    <main className="min-h-screen px-5 py-8 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">Kanban</h1>
            <p className="mt-3 max-w-lg text-base leading-7 text-slate-500">Keep track of what you&apos;re working on.</p>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-3" aria-label="Kanban board">
          {columns.map((column) => {
            const columnTasks = tasks.filter((task) => task.column === column.id);
            const isDropping = dropTarget === column.id && draggedId !== null;
            return <div key={column.id} onDragOver={(event) => { event.preventDefault(); setDropTarget(column.id); setDropBeforeId(null); }} onDragLeave={() => { setDropTarget(null); setDropBeforeId(null); }} onDrop={() => moveTask(column.id)} className={`column-${column.color} flex min-h-[31rem] flex-col p-4 transition-colors ${isDropping ? "column-is-dropping" : ""}`}>
              <div className="mb-5 flex items-start justify-between gap-3"><input aria-label={`Column name: ${column.title}`} value={column.title} onChange={(event) => setColumns((current) => current.map((item) => item.id === column.id ? { ...item, title: event.target.value } : item))} onBlur={(event) => renameColumn(column.id, event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-display)] text-2xl font-semibold outline-none focus:border-b focus:border-slate-400" /></div>
              <div className="flex flex-1 flex-col gap-3">
                {columnTasks.map((task) => <article key={task.id} draggable onDragStart={() => { setDraggedId(task.id); setDropTarget(task.column); }} onDragOver={(event) => { event.preventDefault(); event.stopPropagation(); setDropTarget(column.id); setDropBeforeId(task.id); }} onDragEnd={clearDragState} onDrop={(event) => { event.stopPropagation(); moveTask(column.id, task.id); }} className={`task-card task-card-${column.color} group cursor-grab border border-slate-200 bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.05)] active:cursor-grabbing ${draggedId === task.id ? "is-dragging" : ""} ${deletingId === task.id ? "is-deleting" : ""} ${dropBeforeId === task.id && draggedId !== task.id ? "is-drop-target" : ""}`}><div className="flex items-start justify-between gap-3"><h3 className="font-semibold leading-6 text-slate-800">{task.title}</h3><button type="button" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)} className="delete-button opacity-60 transition-opacity hover:opacity-100">x</button></div>{task.description && <p className="mt-2 text-sm leading-6 text-slate-500">{task.description}</p>}</article>)}
                {columnTasks.length === 0 && <div className="flex flex-1 items-center justify-center border border-dashed border-slate-300 px-6 text-center text-sm text-slate-400">Drop a card here</div>}
              </div>
              {addingTo === column.id ? <form onSubmit={(event) => addTask(event, column.id)} className="mt-4 border border-slate-200 bg-white p-3 shadow-sm"><input name="title" autoFocus required placeholder="What needs doing?" className="w-full border-b border-slate-200 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500" /><textarea name="description" placeholder="A short note (optional)" rows={2} className="mt-2 w-full resize-none text-sm leading-5 outline-none placeholder:text-slate-400" /><div className="mt-2 flex gap-2"><button type="submit" className="primary-button">Add card</button><button type="button" onClick={() => setAddingTo(null)} className="secondary-button">Cancel</button></div></form> : <button type="button" onClick={() => setAddingTo(column.id)} className="add-button mt-4">+ Add card</button>}
            </div>;
          })}
        </section>
      </div>
    </main>
  );
}
