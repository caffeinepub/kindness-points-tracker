import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="w-full max-w-md"
      >
        <div className="pastel-card p-8 text-center space-y-6 border-2">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-6xl mb-3 inline-block">
              <motion.span
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatDelay: 3,
                }}
                style={{ display: "inline-block" }}
              >
                💝
              </motion.span>
            </div>
            <h1 className="font-display text-4xl font-bold text-primary">
              Kindness Corner
            </h1>
            <p className="text-muted-foreground mt-2 font-body">
              A little space to celebrate daily kindness ✨
            </p>
          </motion.div>

          {/* Decorative divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-border" />
            <span className="text-lg">🌸</span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-border" />
          </div>

          {/* Login card section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <div className="rounded-2xl p-4 pastel-lavender border">
              <p className="font-body text-sm text-foreground/80">
                Log in to access your kindness dashboard and start tracking
                daily compliments! 💜
              </p>
            </div>

            <Button
              onClick={login}
              disabled={isLoggingIn}
              className="w-full h-12 text-base font-display font-bold rounded-2xl shadow-soft hover:shadow-glow transition-all duration-200"
              data-ocid="auth.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Logging in...
                </>
              ) : (
                <>Sign In with Internet Identity 💫</>
              )}
            </Button>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-3 gap-3"
          >
            {[
              { emoji: "📝", label: "Log Tasks" },
              { emoji: "⭐", label: "Earn Points" },
              { emoji: "💌", label: "Get Reviews" },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-xl p-3 pastel-pink border text-center"
              >
                <div className="text-xl mb-1">{f.emoji}</div>
                <p className="text-xs font-body font-semibold text-foreground/70">
                  {f.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-muted-foreground mt-4 font-body">
          Powered by kindness & Internet Computer 🌐
        </p>
      </motion.div>
    </div>
  );
}
