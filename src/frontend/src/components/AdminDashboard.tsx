import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Principal } from "@icp-sdk/core/principal";
import { Crown, Loader2, LogOut, Save, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  TaskStatus,
  UserRole,
  useAllTasks,
  useAssignRole,
  useDeleteTask,
  useUpdateTaskPoints,
} from "../hooks/useQueries";
import type { Task } from "../hooks/useQueries";
import AppFooter from "./AppFooter";

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, { label: string; cls: string }> = {
    [TaskStatus.pending]: {
      label: "⏳ Pending",
      cls: "bg-yellow-100 text-yellow-700 border-yellow-200",
    },
    [TaskStatus.approved]: {
      label: "✅ Approved",
      cls: "bg-green-100 text-green-700 border-green-200",
    },
    [TaskStatus.rejected]: {
      label: "💭 Needs Work",
      cls: "bg-red-100 text-red-700 border-red-200",
    },
  };
  const v = map[status] ?? map[TaskStatus.pending];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${v.cls}`}
    >
      {v.label}
    </span>
  );
}

function AdminTaskRow({ task, index }: { task: Task; index: number }) {
  const rowId = String(task.id);
  const [points, setPoints] = useState(String(task.points));
  const [review, setReview] = useState(task.review);
  const [status, setStatus] = useState<TaskStatus>(task.status);

  const updateTask = useUpdateTaskPoints();
  const deleteTask = useDeleteTask();

  async function handleSave() {
    const pts = BigInt(Number.parseInt(points, 10) || 0);
    try {
      await updateTask.mutateAsync({
        id: task.id,
        points: pts,
        review,
        status,
      });
      toast.success("Task updated! ✨");
    } catch {
      toast.error("Failed to update task 😔");
    }
  }

  async function handleDelete() {
    try {
      await deleteTask.mutateAsync(task.id);
      toast.success("Task removed 🗑️");
    } catch {
      toast.error("Failed to delete task 😔");
    }
  }

  const shortPrincipal = `${task.submittedBy.toString().slice(0, 12)}...`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      data-ocid={`todo.item.${index + 1}`}
      className="pastel-card p-4 border space-y-4"
    >
      {/* Task header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-body text-foreground leading-relaxed">
            {task.description}
          </p>
          <div className="flex flex-wrap gap-2 mt-2 items-center">
            <span className="text-xs text-muted-foreground">
              by {shortPrincipal}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">
              {formatDate(task.dateAdded)}
            </span>
            <StatusBadge status={task.status} />
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={deleteTask.isPending}
          className="rounded-xl text-muted-foreground hover:text-destructive shrink-0"
          data-ocid={`todo.delete_button.${index + 1}`}
        >
          {deleteTask.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Editable fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground">
            ⭐ Points
          </p>
          <Input
            id={`points-${rowId}`}
            type="number"
            min={0}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            className="rounded-xl h-9 font-body"
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground">
            📋 Status
          </p>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as TaskStatus)}
          >
            <SelectTrigger className="rounded-xl h-9 font-body">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl font-body">
              <SelectItem value={TaskStatus.pending}>⏳ Pending</SelectItem>
              <SelectItem value={TaskStatus.approved}>✅ Approved</SelectItem>
              <SelectItem value={TaskStatus.rejected}>💭 Needs Work</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground">
            💌 Review
          </p>
          <Textarea
            id={`review-${rowId}`}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Write a short review..."
            rows={2}
            className="rounded-xl resize-none font-body text-sm"
          />
        </div>
      </div>

      <Button
        onClick={handleSave}
        disabled={updateTask.isPending}
        size="sm"
        className="rounded-xl font-display font-bold"
        data-ocid={`todo.save_button.${index + 1}`}
      >
        {updateTask.isPending ? (
          <>
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Saving...
          </>
        ) : (
          <>
            <Save className="mr-1.5 h-3.5 w-3.5" /> Save Changes
          </>
        )}
      </Button>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { clear } = useInternetIdentity();
  const { data: tasks, isLoading } = useAllTasks();
  const assignRole = useAssignRole();

  const [principalInput, setPrincipalInput] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.user);

  const totalTasks = tasks?.length ?? 0;
  const totalPoints = tasks?.reduce((sum, t) => sum + Number(t.points), 0) ?? 0;

  async function handleAssignRole() {
    if (!principalInput.trim()) {
      toast.error("Please enter a principal ID 💭");
      return;
    }
    try {
      const principal = Principal.fromText(principalInput.trim());
      await assignRole.mutateAsync({ user: principal, role: selectedRole });
      setPrincipalInput("");
      toast.success(`Role ${selectedRole} assigned! 🎉`);
    } catch {
      toast.error("Failed to assign role. Check the principal ID? 💭");
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="gradient-header border-b border-border/30 sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            <span className="font-display font-bold text-lg text-primary">
              Kindness HQ
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            className="rounded-xl text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Admin heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
            Admin Panel 👑
          </h1>
          <p className="text-muted-foreground font-body mt-1">
            Review and reward daily kindness ✨
          </p>
        </motion.div>

        {/* Stats cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="pastel-card p-5 border pastel-lavender text-center">
            <p className="font-display text-4xl font-black text-primary">
              {totalTasks}
            </p>
            <p className="text-muted-foreground text-sm font-body mt-1">
              Total Tasks 📝
            </p>
          </div>
          <div className="pastel-card p-5 border pastel-peach text-center">
            <p
              className="font-display text-4xl font-black"
              style={{ color: "oklch(0.65 0.15 55)" }}
            >
              {totalPoints}
            </p>
            <p className="text-muted-foreground text-sm font-body mt-1">
              Points Given ⭐
            </p>
          </div>
        </motion.div>

        {/* Assign role section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="pastel-card p-5 border pastel-pink space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-foreground">
            Assign User Role 🔑
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Enter principal ID..."
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              className="rounded-xl font-body flex-1"
              data-ocid="admin.assign_role.input"
            />
            <Select
              value={selectedRole}
              onValueChange={(v) => setSelectedRole(v as UserRole)}
            >
              <SelectTrigger
                className="rounded-xl font-body w-full sm:w-36"
                data-ocid="admin.assign_role.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl font-body">
                <SelectItem value={UserRole.user}>👤 User</SelectItem>
                <SelectItem value={UserRole.admin}>👑 Admin</SelectItem>
                <SelectItem value={UserRole.guest}>👻 Guest</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleAssignRole}
              disabled={assignRole.isPending}
              className="rounded-xl font-display font-bold shrink-0"
              data-ocid="admin.assign_role.button"
            >
              {assignRole.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Assign 🎯"
              )}
            </Button>
          </div>
        </motion.div>

        {/* All tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <h2 className="font-display font-bold text-xl text-foreground">
            All Kindness Tasks 📚
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="pastel-card p-4 border space-y-3">
                  <Skeleton className="h-4 w-3/4 rounded-full" />
                  <Skeleton className="h-3 w-1/2 rounded-full" />
                  <Skeleton className="h-9 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : !tasks || tasks.length === 0 ? (
            <div
              data-ocid="tasks.empty_state"
              className="pastel-card p-10 border border-dashed text-center space-y-3"
            >
              <div className="text-5xl">🌱</div>
              <p className="font-display font-bold text-lg text-muted-foreground">
                No tasks submitted yet!
              </p>
              <p className="text-muted-foreground text-sm">
                Users will show up here once they submit kindness 💕
              </p>
            </div>
          ) : (
            tasks.map((task, idx) => (
              <AdminTaskRow key={String(task.id)} task={task} index={idx} />
            ))
          )}
        </motion.div>
      </main>

      <AppFooter />
    </div>
  );
}
