import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Bee } from "./Bee";
import { ChevronRight, X } from "lucide-react";

const STEPS = [
  { title: "Welcome to BudgetBees!", body: "I'm Buzz, your money mentor. Let me show you the hive." },
  { title: "Earn coins", body: "Your salary becomes coins. 1 ₹ = 1 coin. Use them in every game." },
  { title: "Allocate wisely", body: "On the Dashboard, split coins into rent, food, transport and more." },
  { title: "Invest & grow", body: "Try FDs, SIPs or stocks. Watch your portfolio rise over months." },
  { title: "Survive crises", body: "Random events test your resilience. Save, loan, or cut — your call." },
];

const KEY = "bb_tutorial_seen";

export function Tutorial() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(KEY)) setOpen(true);
  }, []);

  function close() {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  }

  if (!open) return null;
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-glow">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Bee className="h-12 w-12 animate-float" />
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Step {step + 1} / {STEPS.length}</div>
              <h2 className="text-xl">{s.title}</h2>
            </div>
          </div>
          <button onClick={close} className="rounded-full p-1 hover:bg-accent" aria-label="Skip"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{s.body}</p>

        <div className="mt-5 flex items-center gap-1">
          {STEPS.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-gradient-honey" : "bg-muted"}`} />
          ))}
        </div>

        <div className="mt-5 flex justify-between gap-2">
          <Button variant="ghost" className="rounded-full" onClick={close}>Skip tour</Button>
          <Button
            className="rounded-full"
            onClick={() => (last ? close() : setStep(step + 1))}
          >
            {last ? "Let's go" : "Next"} <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
