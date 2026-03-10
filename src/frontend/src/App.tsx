import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import AdminDashboard from "./components/AdminDashboard";
import AuthPage from "./components/AuthPage";
import UserDashboard from "./components/UserDashboard";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin } from "./hooks/useQueries";

interface DecoItem {
  emoji: string;
  top: string;
  left?: string;
  right?: string;
  delay: string;
  size: string;
}

const DECOS: DecoItem[] = [
  { emoji: "💜", top: "8%", left: "3%", delay: "0s", size: "1.8rem" },
  { emoji: "🌸", top: "15%", right: "5%", delay: "1.5s", size: "2rem" },
  { emoji: "✨", top: "40%", left: "2%", delay: "3s", size: "1.5rem" },
  { emoji: "🎀", top: "55%", right: "3%", delay: "2s", size: "1.8rem" },
  { emoji: "💕", top: "75%", left: "4%", delay: "4s", size: "1.6rem" },
  { emoji: "⭐", top: "85%", right: "6%", delay: "0.5s", size: "1.5rem" },
  { emoji: "🌷", top: "25%", left: "1%", delay: "2.5s", size: "1.7rem" },
  { emoji: "💫", top: "65%", right: "2%", delay: "3.5s", size: "1.6rem" },
];

function FloatingDecorations() {
  return (
    <>
      {DECOS.map((d) => (
        <span
          key={d.emoji}
          className="float-deco"
          style={{
            top: d.top,
            left: d.left,
            right: d.right,
            fontSize: d.size,
            animationDelay: d.delay,
          }}
        >
          {d.emoji}
        </span>
      ))}
    </>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-5xl animate-bounce">💖</div>
          <p className="font-display text-xl text-primary">Loading magic...</p>
          <div className="space-y-2 w-48 mx-auto">
            <Skeleton className="h-3 w-full rounded-full" />
            <Skeleton className="h-3 w-3/4 mx-auto rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <FloatingDecorations />
      <div className="relative z-10">
        {!identity ? (
          <AuthPage />
        ) : isAdminLoading ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="text-5xl animate-spin">✨</div>
              <p className="font-display text-xl text-primary">
                Setting up your space...
              </p>
            </div>
          </div>
        ) : isAdmin ? (
          <AdminDashboard />
        ) : (
          <UserDashboard />
        )}
      </div>
      <Toaster
        toastOptions={{
          classNames: {
            toast: "font-body rounded-2xl",
          },
        }}
      />
    </div>
  );
}
