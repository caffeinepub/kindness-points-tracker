import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, LogOut, Send, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  TaskStatus,
  useAddTask,
  useMyTasks,
  useMyTotalPoints,
} from "../hooks/useQueries";
import AppFooter from "./AppFooter";

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StarDisplay({ count }: { count: number }) {
  if (count === 0)
    return <span className="text-muted-foreground text-sm">No points yet</span>;
  return (
    <span className="text-yellow-500 star-glow">
      {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static star display
        <Star key={i} className="inline-block w-3.5 h-3.5 fill-yellow-400" />
      ))}
      {count > 5 && (
        <span className="text-xs font-bold ml-1 text-yellow-600">
          +{count - 5}
        </span>
      )}
    </span>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  const variants: Record<TaskStatus, { label: string; className: string }> = {
    [TaskStatus.pending]: {
      label: "⏳ Pending",
      className: "bg-yellow-100 text-yellow-700 border-yellow-200",
    },
    [TaskStatus.approved]: {
      label: "✅ Approved",
      className: "bg-green-100 text-green-700 border-green-200",
    },
    [TaskStatus.rejected]: {
      label: "💭 Needs Work",
      className: "bg-red-100 text-red-700 border-red-200",
    },
  };
  const v = variants[status] ?? variants[TaskStatus.pending];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${v.className}`}
    >
      {v.label}
    </span>
  );
}

export default function UserDashboard() {
  const { clear, identity } = useInternetIdentity();
  const [description, setDescription] = useState("");

  const { data: tasks, isLoading: tasksLoading } = useMyTasks();
  const { data: totalPoints } = useMyTotalPoints();
  const addTask = useAddTask();

  const points = Number(totalPoints ?? BigInt(0));
  const maxPoints = Math.max(100, points + 20);
  const progressPct = Math.min(100, (points / maxPoints) * 100);

  async function handleAddTask() {
    if (!description.trim()) {
      toast.error("Please write a kindness note first! 💭");
      return;
    }
    try {
      await addTask.mutateAsync(description.trim());
      setDescription("");
      toast.success("Kindness logged! ✨");
    } catch {
      toast.error("Oops! Something went wrong. Try again? 💫");
    }
  }

  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal ? `${principal.slice(0, 8)}...` : "";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="gradient-header border-b border-border/30 sticky top-0 z-20 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💖</span>
            <span className="font-display font-bold text-lg text-primary">
              Kindness Corner
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:block">
              {shortPrincipal}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clear}
              className="rounded-xl text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Hero welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
            Your Daily Kindness Log 💖
          </h1>
          <p className="text-muted-foreground mt-1 font-body">
            Share your compliments and spread the love every day! 🌸
          </p>
        </motion.div>

        {/* Progress section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          data-ocid="progress.section"
          className="pastel-card p-5 border pastel-lavender"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display font-bold text-lg text-foreground">
                Your Kindness Points ✨
              </p>
              <p className="text-muted-foreground text-sm">
                Keep spreading the love!
              </p>
            </div>
            <motion.div
              key={points}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="flex flex-col items-center"
            >
              <span className="font-display text-4xl font-black text-primary">
                {points}
              </span>
              <span className="text-xs text-muted-foreground">total pts</span>
            </motion.div>
          </div>

          {/* Gradient progress bar */}
          <div className="space-y-2">
            <div className="relative h-4 rounded-full overflow-hidden bg-primary/10">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, oklch(0.70 0.14 300), oklch(0.82 0.12 5), oklch(0.85 0.11 55))",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0</span>
              <span>
                🌟 {points} / {maxPoints} pts
              </span>
            </div>
          </div>

          {/* Milestone stars */}
          <div className="flex gap-1 mt-3 flex-wrap">
            {[10, 25, 50, 100, 200].map((milestone) => (
              <span
                key={milestone}
                className={`text-sm transition-all duration-300 ${
                  points >= milestone ? "star-glow opacity-100" : "opacity-25"
                }`}
              >
                ⭐
              </span>
            ))}
            {points >= 200 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-sm"
              >
                🏆
              </motion.span>
            )}
          </div>
        </motion.div>

        {/* Add task form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="pastel-card p-5 border pastel-peach"
        >
          <h2 className="font-display font-bold text-lg mb-3 text-foreground">
            Share a Kindness 💌
          </h2>
          <div className="space-y-3">
            <Textarea
              placeholder="Write something sweet and kind... e.g. You have the most beautiful smile that lights up every room! 🌸"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                  handleAddTask();
              }}
              rows={3}
              className="rounded-2xl border-border/60 resize-none font-body focus-visible:ring-primary/40"
              data-ocid="todo.input"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Tip: Ctrl+Enter to submit quickly ✨
              </p>
              <Button
                onClick={handleAddTask}
                disabled={addTask.isPending || !description.trim()}
                className="rounded-2xl font-display font-bold shadow-soft"
                data-ocid="todo.add_button"
              >
                {addTask.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" /> Share Kindness
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Task list */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="space-y-3"
        >
          <h2 className="font-display font-bold text-xl text-foreground">
            Your Kindness History 📚
          </h2>

          {tasksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="pastel-card p-4 border space-y-2">
                  <Skeleton className="h-4 w-3/4 rounded-full" />
                  <Skeleton className="h-3 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          ) : !tasks || tasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              data-ocid="tasks.empty_state"
              className="pastel-card p-10 border border-dashed text-center space-y-3"
            >
              <div className="text-5xl">🌱</div>
              <p className="font-display font-bold text-lg text-muted-foreground">
                No kindness logged yet!
              </p>
              <p className="text-muted-foreground text-sm">
                Be the first to share something sweet 💕
              </p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {[...tasks].reverse().map((task, idx) => (
                <motion.div
                  key={String(task.id)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  data-ocid={`todo.item.${idx + 1}`}
                  className="pastel-card p-4 border space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-body text-foreground flex-1 leading-relaxed">
                      {task.description}
                    </p>
                    <StatusBadge status={task.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <StarDisplay count={Number(task.points)} />
                      {Number(task.points) > 0 && (
                        <span className="text-xs text-muted-foreground ml-1">
                          ({Number(task.points)} pts)
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(task.dateAdded)}
                    </span>
                  </div>
                  {task.review && (
                    <div className="rounded-xl p-3 pastel-pink border">
                      <p className="text-xs font-semibold text-foreground/60 mb-1">
                        💌 Admin Review
                      </p>
                      <p className="text-sm font-body text-foreground">
                        {task.review}
                      </p>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </motion.div>
      </main>

      <AppFooter />
    </div>
  );
}
