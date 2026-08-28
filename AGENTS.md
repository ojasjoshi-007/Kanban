# AGENTS.md

## Project: Simple Next.js Kanban Board

Build a clean, simple Kanban board using Next.js.

The goal is a **small, polished, functional Kanban app**. Do not add features that are not explicitly requested.

---

## Core Requirements

The app must support only these core interactions:

1. Display Kanban columns.
2. Display cards/tasks inside columns.
3. Drag and drop cards between columns.
4. Add a new card.
5. Delete an existing card.
6. Persist the board state during the current session.

Keep the implementation simple and easy to understand.

---

## Tech Stack

Use:

* Next.js
* React
* TypeScript
* Tailwind CSS
* HTML5 Drag and Drop API unless a drag-and-drop library is genuinely necessary

Prefer existing project dependencies.

Do not introduce additional libraries unless there is a clear technical reason.

---

## Board Structure

Use three simple columns:

* To Do
* In Progress
* Done

Cards should contain only the information necessary for a basic task:

* Title
* Optional short description

Do not add:

* priorities
* labels
* due dates
* assignees
* comments
* attachments
* subtasks
* progress indicators
* analytics
* notifications
* activity feeds

unless explicitly requested later.

---

## Adding Cards

Provide a simple "Add card" interaction.

The user should be able to:

1. Click Add Card.
2. Enter the task title.
3. Optionally enter a short description.
4. Create the card.

Keep the form minimal.

Do not create a multi-step modal or complicated form.

---

## Deleting Cards

Every card should have a simple delete action.

Deletion should be obvious but not visually distracting.

A lightweight confirmation is acceptable if necessary, but do not build a complicated confirmation flow.

---

## Drag and Drop

Cards must be draggable.

Users should be able to move cards:

* To Do → In Progress
* To Do → Done
* In Progress → To Do
* In Progress → Done
* Done → In Progress
* Done → To Do

Cards should visually indicate where they can be dropped.

Keep drag-and-drop behavior predictable and smooth.

Do not add:

* advanced sorting
* swimlanes
* nested boards
* multi-select dragging
* custom drag-and-drop modes

---

## Visual Design

Use a **bright, colorful, friendly visual theme**.

Avoid the common dark-mode AI/SaaS aesthetic.

Do not use:

* dark dashboards
* neon cyan/purple gradients
* excessive glowing effects
* glassmorphism
* excessive rounded containers
* excessive pills/badges
* unnecessary shadows
* overly futuristic UI

Prefer:

* bright background
* colorful columns
* clear typography
* generous spacing
* simple cards
* subtle shadows
* restrained border radius
* strong visual hierarchy

Each Kanban column can have its own light accent color.

Example direction:

* To Do → blue
* In Progress → yellow/orange
* Done → green

Use colors consistently and avoid making every element colorful.

---

## Layout

The board should be the main focus of the page.

Suggested structure:

```text
                Kanban Board
          Simple task management

     ┌────────────┐ ┌────────────┐ ┌────────────┐
     │   TO DO    │ │ IN PROGRESS│ │    DONE    │
     │            │ │            │ │            │
     │  Card      │ │  Card      │ │  Card      │
     │            │ │            │ │            │
     │  Card      │ │            │ │            │
     │            │ │            │ │            │
     │ + Add Card │ │ + Add Card │ │ + Add Card │
     └────────────┘ └────────────┘ └────────────┘
```

The board should work well on desktop and have a sensible responsive layout on smaller screens.

Do not build a sidebar unless it is actually necessary.

---

## Components

Keep components reasonably small and understandable.

A reasonable structure could be:

```text
components/
  kanban-board.tsx
  kanban-column.tsx
  task-card.tsx
  add-task.tsx
```

Do not create dozens of tiny components without a reason.

Avoid premature abstraction.

---

## State Management

Use simple React state.

For example:

```ts
type Task = {
  id: string
  title: string
  description?: string
  column: "todo" | "in-progress" | "done"
}
```

Keep state local unless the application genuinely requires something else.

Do not introduce Redux, Zustand, Context, a database, or a backend for this simple version.

---

## Data Persistence

For the initial implementation, persistence can use `localStorage`.

The board should remain intact after refreshing the page.

Do not add authentication or a database.

---

## Code Quality

Write straightforward TypeScript and React.

Prefer readable code over clever code.

Avoid unnecessary abstractions.

Avoid premature optimization.

Use semantic HTML where appropriate.

Ensure interactive elements are keyboard accessible where reasonably possible.

Do not leave dead code or unused dependencies.

---

## Comments

**Use comments only when they are genuinely useful.**

Do not add comments that merely describe obvious code.

Bad:

```ts
// Set the tasks
setTasks(tasks)
```

Good:

```ts
// Restore the saved board only after mounting to avoid a hydration mismatch.
```

If the code is self-explanatory, do not comment it.

---

## Error Handling

Handle basic user input safely.

Prevent creation of completely empty cards.

Avoid unnecessary error states and elaborate validation.

The app should fail gracefully without building an elaborate notification system.

---

## UX Principles

The app should feel:

* fast
* simple
* obvious
* colorful
* responsive
* pleasant to use

A user should understand the interface immediately without instructions.

Prioritize interaction quality over adding features.

---

## Strict Scope Rule

**Do not add features just because they would be useful in a real Kanban product.**

Do NOT add:

* authentication
* user accounts
* teams
* workspaces
* databases
* API routes
* search
* filters
* sorting controls
* task labels
* task priorities
* due dates
* calendars
* notifications
* activity history
* analytics
* dark mode
* themes
* settings pages
* onboarding
* AI features
* keyboard shortcut systems
* collaboration
* comments
* file uploads

unless explicitly requested.

When in doubt, choose the **simpler implementation**.

The goal is a polished small Kanban board, not a full project-management platform.
