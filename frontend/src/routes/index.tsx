import { createFileRoute, Link } from "@tanstack/react-router";
import { Bee } from "@/components/Bee";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Coins, PiggyBank, TrendingUp, Zap, ShieldAlert, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BudgetBees — Learn money management through play" },
      {
        name: "description",
        content:
          "A gamified financial literacy app. Earn coins, budget expenses, simulate investments, and survive crises.",
      },
      { property: "og:title", content: "BudgetBees — Learn money the playful way" },
      {
        property: "og:description",
        content: "Gamified budgeting, investing and crisis simulator.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5">
        <Link to="/" className="flex items-center gap-2">
          <Bee className="h-9 w-9" />
          <span className="text-lg font-bold">
            Budget<span className="text-gradient-honey">Bees</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link to="/register">
            <Button>Get Started</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 pt-10 pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> Gamified Financial Literacy
              </span>
              <h1 className="mt-5 text-5xl leading-tight md:text-6xl">
                Learn Money Management <span className="text-gradient-honey">Through Play</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-muted-foreground">
                Earn coins from your salary, budget like a pro, simulate investments, and survive
                random crises — all while having fun.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button size="lg" className="rounded-full">
                    Start Learning
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="rounded-full">
                  Watch Demo
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-honey-deep" /> 50K+ coins earned
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-success" /> 3-month simulator
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 -z-10 bg-gradient-honey opacity-20 blur-3xl" />
              <div className="relative mx-auto flex h-96 w-96 items-center justify-center">
                <Bee className="h-72 w-72 animate-float" />
                {[
                  "top-4 left-6",
                  "top-10 right-2",
                  "bottom-8 left-2",
                  "bottom-2 right-12",
                ].map((pos, i) => (
                  <div
                    key={i}
                    className={`absolute ${pos} flex h-12 w-12 animate-float items-center justify-center rounded-full bg-gradient-honey shadow-glow`}
                    style={{ animationDelay: `${i * 0.6}s` }}
                  >
                    <Coins className="h-6 w-6 text-primary-foreground" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl">Three games. One financial brain.</h2>
            <p className="mt-3 text-muted-foreground">
              Each module sharpens a real-world money skill.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: PiggyBank,
                title: "Budgeting Game",
                desc: "Allocate coins across rent, food, transport, and more without going broke.",
              },
              {
                icon: TrendingUp,
                title: "Investment Simulator",
                desc: "FDs, SIPs, stocks. Watch your portfolio grow — or crash.",
              },
              {
                icon: ShieldAlert,
                title: "Crisis Challenge",
                desc: "Medical bills, layoffs, broken phones. Make the call: savings, loan, or cuts.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="group rounded-3xl border bg-card p-6 shadow-soft transition-transform hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-honey">
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mt-5 text-xl">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl">How it works</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              { n: 1, t: "Earn coins", d: "Convert your salary into in-game coins." },
              { n: 2, t: "Allocate expenses", d: "Split coins across needs and wants." },
              { n: 3, t: "Invest wisely", d: "Pick FD, SIP or stocks each month." },
              { n: 4, t: "Handle crises", d: "Random events test your resilience." },
            ].map((s) => (
              <div key={s.n} className="rounded-3xl border bg-card p-6 text-center shadow-soft">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-2xl font-bold text-secondary-foreground">
                  {s.n}
                </div>
                <h3 className="mt-4 text-lg">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="overflow-hidden rounded-3xl bg-gradient-honey p-10 text-center text-primary-foreground shadow-glow">
            <Zap className="mx-auto h-10 w-10" />
            <h2 className="mt-3 text-4xl">Ready to buzz with your finances?</h2>
            <p className="mx-auto mt-2 max-w-xl opacity-90">
              Start your 3-month financial journey in under a minute.
            </p>
            <Link to="/register" className="mt-6 inline-block">
              <Button size="lg" variant="secondary" className="rounded-full">
                Create your account
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
