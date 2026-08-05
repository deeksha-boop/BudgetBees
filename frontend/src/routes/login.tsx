// src/routes/login.tsx — API integration via useAuth()
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BeeMascot } from "@/components/BeeMascot";
import { Bee } from "@/components/Bee";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { sfx } from "@/lib/sound";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in to BudgetBees" },
      { name: "description", content: "Welcome back to your financial hive." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await login({ email, password: pwd });
      sfx.buzz();
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      setErr(error.message || "Login failed. Please try again.");
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: Hero with bee mascot */}
      <aside className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-honey p-10 text-primary-foreground lg:flex">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 0, transparent 40%)" }} />
        <div className="relative z-10 flex flex-col items-center text-center animate-fade-up">
          <BeeMascot size={360} />
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Your hive awaits
          </span>
          <h2 className="mt-4 text-5xl font-bold tracking-tight">Welcome back.</h2>
          <p className="mt-3 max-w-sm opacity-95">
            Turn every rupee into progress. Earn BeeCoins, build wealth.
          </p>
        </div>
      </aside>

      {/* Right: Form */}
      <section className="flex items-center justify-center p-6">
        <form
          onSubmit={handleSubmit}
          className="glass w-full max-w-md rounded-3xl p-8 shadow-soft animate-fade-up"
        >
          <Link to="/" className="flex items-center gap-2">
            <Bee className="h-8 w-8" />
            <span className="font-bold">BudgetBees</span>
          </Link>
          <h1 className="mt-6 text-3xl">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Learn money. Level up life.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <div className="relative mt-1">
                <input
                  type={show ? "text" : "password"}
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  className="w-full rounded-xl border bg-background/70 px-3 py-2 pr-10 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-foreground"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" className="rounded" /> Remember me
              </label>
              <a className="text-muted-foreground hover:underline">Forgot?</a>
            </div>
          </div>

          {err && <p className="mt-4 text-sm text-destructive">{err}</p>}

          <Button
            type="submit"
            size="lg"
            disabled={loading}
            onMouseEnter={() => sfx.click()}
            className="mt-6 w-full rounded-full"
          >
            {loading ? "Signing in…" : "Log in"}
          </Button>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link to="/register" className="font-semibold text-foreground hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
