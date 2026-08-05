// src/routes/register.tsx — API integration via useAuth()
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bee } from "@/components/Bee";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your BudgetBees account" },
      { name: "description", content: "Sign up to start your gamified money journey." },
    ],
  }),
  component: Register,
});

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [err, setErr] = useState<string | null>(null);

  const s = useMemo(() => strength(form.password), [form.password]);
  const labels = ["Too weak", "Weak", "Okay", "Good", "Strong"];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return setErr("Please fill all fields.");
    if (form.password !== form.confirm) return setErr("Passwords do not match.");
    if (s < 2) return setErr("Use a stronger password.");
    setErr(null);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate({ to: "/onboarding" });
    } catch (error: any) {
      setErr(error.message || "Registration failed. Please try again.");
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-honey p-10 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <Bee className="h-9 w-9" />
          <span className="text-lg font-bold">BudgetBees</span>
        </Link>
        <div>
          <h2 className="text-4xl">Welcome to the hive.</h2>
          <p className="mt-3 max-w-md opacity-90">
            Create an account and turn your salary into a 3-month journey of smart money decisions.
          </p>
        </div>
        <Bee className="absolute -right-10 -bottom-10 h-72 w-72 animate-float opacity-30" />
      </aside>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-soft">
          <h1 className="text-3xl">Create account</h1>
          <p className="mt-1 text-sm text-muted-foreground">It only takes a moment.</p>

          <div className="mt-6 space-y-4">
            <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />

            <div>
              <label className="text-sm font-medium">Password</label>
              <div className="relative mt-1">
                <input
                  type={show ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl border bg-background px-3 py-2 pr-10 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-foreground"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < s ? "bg-gradient-honey" : "bg-muted"}`}
                  />
                ))}
              </div>
              {form.password && (
                <p className="mt-1 text-xs text-muted-foreground">{labels[s]}</p>
              )}
            </div>

            <Field
              label="Confirm password"
              type={show ? "text" : "password"}
              value={form.confirm}
              onChange={(v) => setForm({ ...form, confirm: v })}
            />
          </div>

          {err && <p className="mt-4 text-sm text-destructive">{err}</p>}

          <Button type="submit" className="mt-6 w-full rounded-full" size="lg" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </Button>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already a bee?{" "}
            <Link to="/login" className="font-semibold text-foreground hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}

function Field({
  label, value, onChange, type = "text",
}: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
