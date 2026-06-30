"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Check,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Plus,
  RotateCw,
  Sparkles,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import type { DBTask } from "@/lib/db/tasks";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Today", icon: LayoutDashboard },
  { href: "/dashboard#plan", label: "Plan", icon: CalendarDays },
  { href: "/dashboard#risks", label: "Risks", icon: TriangleAlert },
  { href: "/dashboard#actions", label: "Actions", icon: Sparkles },
  { href: "/dashboard#tasks", label: "Tasks", icon: ListChecks },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [tasks, setTasks] = useState<DBTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDue, setNewDue] = useState("");
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/workspace/tasks");
      const data = await res.json();
      if (data.success && data.tasks) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("[Finisieve] Failed to fetch synced tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, []);

  useEffect(() => {
    if (addingTask) {
      inputRef.current?.focus();
    }
  }, [addingTask]);

  const handleToggle = async (task: DBTask) => {
    if (!task.id || togglingId) return;
    const newStatus = task.status === "completed" ? "active" : "completed";
    setTogglingId(task.id);
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );
    try {
      await fetch("/api/workspace/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: task.id, status: newStatus }),
      });
    } catch (err) {
      console.error("[Finisieve] Failed to toggle task:", err);
      // Revert on error
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (taskId: string) => {
    if (deletingId) return;
    setDeletingId(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await fetch("/api/workspace/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId }),
      });
    } catch (err) {
      console.error("[Finisieve] Failed to delete task:", err);
      fetchTasks(); // Refetch to restore on error
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddTask = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newTitle.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/workspace/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim(), dueDate: newDue || null }),
      });
      const data = await res.json();
      if (data.success) {
        const newTask: DBTask = {
          id: data.id,
          title: newTitle.trim(),
          dueDate: newDue || null,
          status: "active",
        };
        setTasks((prev) => [newTask, ...prev]);
        setNewTitle("");
        setNewDue("");
        setAddingTask(false);
      }
    } catch (err) {
      console.error("[Finisieve] Failed to create task:", err);
    } finally {
      setSaving(false);
    }
  };

  const activeTasks = tasks.filter((t) => t.status === "active");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  return (
    <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-sidebar md:flex md:flex-col">
      <div className="flex h-14 items-center border-b border-border/60 px-4">
        <Logo />
      </div>

      {/* Navigation section */}
      <div className="flex-1 overflow-y-auto py-3 space-y-6">
        <nav className="flex flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href.split("#")[0];

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Task List */}
        <div className="space-y-2 pt-4 border-t border-border/40 px-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Tasks
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setAddingTask((v) => !v)}
                className={cn(
                  "rounded p-0.5 transition-colors",
                  addingTask
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Add task"
              >
                {addingTask ? <X className="size-3" /> : <Plus className="size-3" />}
              </button>
              <button
                onClick={fetchTasks}
                disabled={loading}
                className="text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                title="Sync Tasks"
              >
                <RotateCw className={cn("size-3", loading && "animate-spin")} />
              </button>
            </div>
          </div>

          {/* Add Task Form */}
          {addingTask && (
            <form
              onSubmit={handleAddTask}
              className="rounded-lg border border-border/60 bg-muted/20 p-2 space-y-1.5"
            >
              <input
                ref={inputRef}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task title..."
                className="w-full rounded-md border border-border/60 bg-background px-2 py-1 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
              />
              <input
                type="date"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="w-full rounded-md border border-border/60 bg-background px-2 py-1 text-xs text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
              />
              <button
                type="submit"
                disabled={!newTitle.trim() || saving}
                className="flex w-full items-center justify-center gap-1 rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground transition-opacity disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Check className="size-3" />
                )}
                Add task
              </button>
            </form>
          )}

          <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
            {tasks.length === 0 ? (
              <p className="text-xs text-muted-foreground px-2 py-1 italic">
                {loading ? "Syncing..." : "No synced tasks"}
              </p>
            ) : (
              <>
                {activeTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={() => handleToggle(task)}
                    onDelete={() => task.id && handleDelete(task.id)}
                    isToggling={togglingId === task.id}
                    isDeleting={deletingId === task.id}
                  />
                ))}

                {completedTasks.length > 0 && (
                  <>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-2 pt-2">
                      Completed
                    </p>
                    {completedTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onToggle={() => handleToggle(task)}
                        onDelete={() => task.id && handleDelete(task.id)}
                        isToggling={togglingId === task.id}
                        isDeleting={deletingId === task.id}
                      />
                    ))}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 p-4 shrink-0">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Finish meaningful work — not endless lists.
        </p>
      </div>
    </aside>
  );
}

function TaskRow({
  task,
  onToggle,
  onDelete,
  isToggling,
  isDeleting,
}: {
  task: DBTask;
  onToggle: () => void;
  onDelete: () => void;
  isToggling: boolean;
  isDeleting: boolean;
}) {
  const done = task.status === "completed";

  return (
    <div
      className={cn(
        "group flex items-start gap-1.5 rounded-md p-1.5 text-xs transition-colors",
        isDeleting ? "opacity-40" : "hover:bg-sidebar-accent/30"
      )}
    >
      {/* Checkbox */}
      <button
        onClick={onToggle}
        disabled={isToggling || isDeleting}
        className={cn(
          "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded border transition-colors",
          done
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border hover:border-primary/60"
        )}
        aria-label={done ? "Mark active" : "Mark completed"}
      >
        {isToggling ? (
          <Loader2 className="size-2.5 animate-spin" />
        ) : done ? (
          <Check className="size-2.5" />
        ) : null}
      </button>

      {/* Title + due */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate font-medium leading-tight",
            done && "line-through text-muted-foreground"
          )}
          title={task.title}
        >
          {task.title}
        </p>
        {task.dueDate && (
          <span className="text-[9px] text-muted-foreground font-mono">
            {new Date(task.dueDate).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
        {task.googleTaskId && (
          <span className="ml-1 text-[8px] text-muted-foreground/60">G</span>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={onDelete}
        disabled={isDeleting}
        className="mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive disabled:opacity-30"
        aria-label="Delete task"
      >
        <Trash2 className="size-3" />
      </button>
    </div>
  );
}
