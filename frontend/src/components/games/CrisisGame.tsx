import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle, Heart, Briefcase, Smartphone, Car, Plane, Home, Stethoscope,
  Zap, Droplets, GraduationCap, Glasses, BookOpen, PawPrint, Wrench, Filter,
  Users, Pill, X, Bike, RefreshCcw,
} from "lucide-react";
import { sfx } from "@/lib/sound";
import { awardXp, bumpCounter, unlockBadge } from "@/lib/game";

type CrisisType = {
  id: string;
  title: string;
  desc: string;
  cost: number;
  icon: React.ComponentType<{ className?: string }>;
  lesson: string;
};

const CRISES: CrisisType[] = [
  { id: "med",     title: "Medical Emergency",      desc: "Surprise hospital bill arrived.",            cost: 4000, icon: Heart,        lesson: "Health insurance + emergency fund are non-negotiable." },
  { id: "job",     title: "Job Layoff",             desc: "Company downsized. No salary this month.",   cost: 5000, icon: Briefcase,    lesson: "Aim for 6 months of expenses in liquid savings." },
  { id: "phone",   title: "Broken Phone",           desc: "Dropped your phone. Repair or replace.",     cost: 2000, icon: Smartphone,   lesson: "A small gadget fund avoids EMIs for routine breakage." },
  { id: "car",     title: "Car Trouble",            desc: "Engine died on the way to work.",            cost: 3000, icon: Car,          lesson: "Vehicle service fund saves you from loans on repairs." },
  { id: "laptop",  title: "Laptop Repair",          desc: "Motherboard failure. Out of warranty.",      cost: 3500, icon: Wrench,       lesson: "Always budget for tech depreciation, not just price." },
  { id: "bike",    title: "Stolen Bicycle",         desc: "Someone took your locked bike overnight.",   cost: 1500, icon: Bike,         lesson: "Insurance for daily-use items pays for itself fast." },
  { id: "travel",  title: "Emergency Travel",       desc: "Family event needs you home tomorrow.",      cost: 4500, icon: Plane,        lesson: "Last-minute fares show why a buffer fund matters." },
  { id: "rent",    title: "Rent Increase",          desc: "Landlord raised rent by 15%.",               cost: 2500, icon: Home,         lesson: "Cap rent at ≤30% of income to absorb shocks." },
  { id: "phoneR",  title: "Phone Replacement",      desc: "Old phone died. Need one for work calls.",   cost: 8000, icon: Smartphone,   lesson: "Buy mid-range, not flagship, when forced to replace." },
  { id: "dental",  title: "Dental Treatment",       desc: "Root canal needed urgently.",                cost: 6000, icon: Stethoscope,  lesson: "Dental rarely covered — keep a separate health buffer." },
  { id: "elec",    title: "Electricity Bill Spike", desc: "Summer AC bill 3× normal.",                  cost: 1800, icon: Zap,          lesson: "Budget seasonally, not as a flat monthly average." },
  { id: "ins",     title: "Insurance Deductible",   desc: "Claim approved, but you owe deductible.",    cost: 2500, icon: Filter,       lesson: "Know your deductible BEFORE you file a claim." },
  { id: "flood",   title: "Flood Damage",           desc: "Monsoon ruined the carpet & a wall.",        cost: 5500, icon: Droplets,     lesson: "Home contents insurance is cheap — most skip it." },
  { id: "exam",    title: "Exam Registration",      desc: "Certification fee due this week.",           cost: 3000, icon: GraduationCap, lesson: "Career growth is a budget line, not a surprise." },
  { id: "specs",   title: "Replacement Spectacles", desc: "Sat on your glasses. Need a new pair.",      cost: 2200, icon: Glasses,      lesson: "Vision care belongs in your annual health bucket." },
  { id: "passport",title: "Passport Renewal",       desc: "Expiring next month. Tatkal needed.",        cost: 3500, icon: BookOpen,     lesson: "Document renewals are predictable — calendar them." },
  { id: "pet",     title: "Pet Treatment",          desc: "Vet diagnosed your pet with an infection.",  cost: 2800, icon: PawPrint,     lesson: "Pet parents need a tiny dedicated emergency fund." },
  { id: "appl",    title: "Appliance Repair",       desc: "Fridge stopped cooling. Compressor gone.",   cost: 4000, icon: Wrench,       lesson: "Plan for one major appliance repair every year." },
  { id: "water",   title: "Water Purifier Service", desc: "Filter expired. Service overdue.",           cost: 1200, icon: Filter,       lesson: "AMC contracts smooth small repeating expenses." },
  { id: "family",  title: "Family Emergency",       desc: "Need to send money home this week.",         cost: 6000, icon: Users,        lesson: "A 'family help' bucket prevents derailing your budget." },
  { id: "med2",    title: "Urgent Medicine",        desc: "Pharmacy run for a sick relative.",          cost: 1500, icon: Pill,         lesson: "Tiny health buffer beats reaching for credit." },
  { id: "cancel",  title: "Travel Cancellation",    desc: "Flight cancelled, refund will take weeks.",  cost: 4200, icon: Plane,        lesson: "Travel insurance is cheaper than the fare you lost." },
];

type Choice = "savings" | "loan" | "cuts";
const CHOICES: { id: Choice; label: string; desc: string; impact: string; tone: "good" | "warn" | "bad" }[] = [
  { id: "savings", label: "Use Savings",     desc: "Pay from your emergency fund.",   impact: "Stress -10 · Savings drained", tone: "good" },
  { id: "cuts",    label: "Cut Expenses",    desc: "Slash spending hard for a month.", impact: "Stress +25 · Lifestyle hit",  tone: "warn" },
  { id: "loan",    label: "Take a Loan",     desc: "Borrow at 12% interest.",          impact: "Debt +cost · Stress +15",      tone: "bad" },
];

export function CrisisGame({ autoStart = false }: { autoStart?: boolean }) {
  const [active, setActive] = useState<CrisisType | null>(autoStart ? pick() : null);
  const [outcome, setOutcome] = useState<{ crisis: CrisisType; choice: Choice } | null>(null);

  function pick(): CrisisType {
    return CRISES[Math.floor(Math.random() * CRISES.length)];
  }
  function trigger() {
    setOutcome(null);
    sfx.buzz();
    setActive(pick());
  }
  function decide(choice: Choice) {
    if (!active) return;
    setOutcome({ crisis: active, choice });
    setActive(null);
    const xp = choice === "savings" ? 100 : choice === "cuts" ? 70 : 40;
    if (choice === "savings") {
      sfx.win();
      const n = bumpCounter("crisis_savings", 5, "finance_strategist");
      if (n >= 1) unlockBadge("first_saver");
    } else {
      sfx.loss();
    }
    bumpCounter("crisis_total", 3, "crisis_survivor");
    awardXp(xp, `Survived: ${active.title}`);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-2xl">Crisis Challenge</h2>
            <p className="text-sm text-muted-foreground">{CRISES.length}+ random life events. Smart choices = more XP.</p>
          </div>
        </div>
      </div>

      {/* Mystery panel — scenarios stay hidden until Start */}
      <div className="mt-6 rounded-3xl bg-gradient-honey p-8 text-center text-primary-foreground shadow-glow">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-3xl backdrop-blur">
          ❓
        </div>
        <h3 className="text-2xl">Brace yourself.</h3>
        <p className="mx-auto mt-2 max-w-md opacity-90">
          A surprise crisis is waiting. We won't spoil it — click below to reveal one of {CRISES.length}+ scenarios.
        </p>
        <Button onClick={trigger} size="lg" variant="secondary" className="mt-6 rounded-full">
          {outcome ? <><RefreshCcw className="mr-2 h-4 w-4" /> Trigger Another Crisis</> : "Reveal My Crisis"}
        </Button>
      </div>

      {outcome && (
        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-soft animate-fade-in">
          <h3 className="text-xl">Decision recorded</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            You faced <span className="font-semibold text-foreground">{outcome.crisis.title}</span> and chose to{" "}
            <span className="font-semibold text-foreground">{CHOICES.find((c) => c.id === outcome.choice)?.label}</span>.
          </p>
          <div className="mt-3 rounded-2xl bg-accent p-3 text-sm">
            💡 <span className="font-semibold">Lesson:</span> {outcome.crisis.lesson}
          </div>
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl border bg-card p-6 shadow-glow animate-scale-in">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground animate-pulse">
                <active.icon className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wider text-destructive">Crisis!</div>
                <h2 className="text-2xl">{active.title}</h2>
              </div>
              <button onClick={() => setActive(null)} className="rounded-full p-1 hover:bg-accent" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{active.desc}</p>
            <div className="mt-2 text-sm">Cost: <span className="font-bold text-destructive">{active.cost} coins</span></div>

            <div className="mt-5 space-y-2">
              {CHOICES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => decide(c.id)}
                  className={`flex w-full items-start justify-between gap-4 rounded-2xl border bg-background p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft ${
                    c.tone === "good" ? "hover:border-success" : c.tone === "warn" ? "hover:border-honey" : "hover:border-destructive"
                  }`}
                >
                  <div>
                    <div className="font-semibold">{c.label}</div>
                    <div className="text-xs text-muted-foreground">{c.desc}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs">{c.impact}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
