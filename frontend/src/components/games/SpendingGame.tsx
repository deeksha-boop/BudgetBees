import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Timer as TimerIcon, ShoppingBag, X, PiggyBank, Check, AlertCircle } from "lucide-react";
import { sfx } from "@/lib/sound";
import { awardXp, unlockBadge } from "@/lib/game";

type Item = {
  id: number;
  name: string;
  emoji: string;
  price: number;
  type: "need" | "want";
  scenario: string;
};

const POOL: Item[] = [
  // Wants
  { id: 1, name: "Gaming Skin",          emoji: "🎮", price: 600,  type: "want", scenario: "Limited drop ends tonight!" },
  { id: 2, name: "Designer Sunglasses",  emoji: "🕶️", price: 1200, type: "want", scenario: "You already own two pairs." },
  { id: 3, name: "Fancy Coffee",         emoji: "☕", price: 250,  type: "want", scenario: "Third cafe run this week." },
  { id: 4, name: "Movie Tickets",        emoji: "🎬", price: 500,  type: "want", scenario: "Streaming it next month is free." },
  { id: 5, name: "New Sneakers",         emoji: "👟", price: 1800, type: "want", scenario: "Your old ones look fine." },
  { id: 6, name: "Wireless Earbuds",     emoji: "🎧", price: 800,  type: "want", scenario: "Yours work perfectly." },
  { id: 7, name: "Smart Watch",          emoji: "⌚", price: 1500, type: "want", scenario: "Phone shows time already." },
  { id: 8, name: "Concert Ticket",       emoji: "🎤", price: 900,  type: "want", scenario: "Heavy FOMO from friends." },
  { id: 9, name: "Boba Tea",             emoji: "🧋", price: 150,  type: "want", scenario: "Daily habit forming." },
  { id: 10, name: "Streaming Plan",      emoji: "📺", price: 300,  type: "want", scenario: "You already have two subs." },
  { id: 11, name: "Designer Cap",        emoji: "🧢", price: 600,  type: "want", scenario: "Saw it on Instagram." },
  { id: 12, name: "Gourmet Burger",      emoji: "🍔", price: 400,  type: "want", scenario: "Ate one hour ago." },
  // Needs
  { id: 50, name: "Prescription Medicine", emoji: "💊", price: 200, type: "need", scenario: "Doctor said today." },
  { id: 51, name: "Bus Pass",             emoji: "🚌", price: 220,  type: "need", scenario: "Daily commute." },
  { id: 52, name: "Textbook",             emoji: "📚", price: 350,  type: "need", scenario: "Exam in 2 weeks." },
  { id: 53, name: "Groceries",            emoji: "🛒", price: 250,  type: "need", scenario: "Fridge is empty." },
  { id: 54, name: "Phone Charger",        emoji: "🔌", price: 180,  type: "need", scenario: "Yours just snapped." },
  { id: 55, name: "Electricity Bill",     emoji: "💡", price: 300,  type: "need", scenario: "Due tomorrow." },
  { id: 56, name: "Vegetables",           emoji: "🥦", price: 180,  type: "need", scenario: "Cooking at home this week." },
  { id: 57, name: "Cooking Gas",          emoji: "🔥", price: 320,  type: "need", scenario: "Cylinder finished." },
  { id: 58, name: "Internet Bill",        emoji: "🌐", price: 450,  type: "need", scenario: "WFH this week." },
  { id: 59, name: "Notebook & Pens",      emoji: "📒", price: 90,   type: "need", scenario: "Work supplies out." },
  { id: 60, name: "Water Bill",           emoji: "🚿", price: 180,  type: "need", scenario: "Last reminder." },
];

const SECONDS = 15;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Decision = { item: Item; correct: boolean; choice: "buy" | "save" };

export function SpendingGame({ autoStart = false }: { autoStart?: boolean }) {
  const [seconds, setSeconds] = useState(SECONDS);
  const [queue, setQueue] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [started, setStarted] = useState(autoStart);
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useState<{ correct: boolean; msg: string } | null>(null);
  const xpGiven = useRef(false);

  // Init / restart
  useEffect(() => {
    if (started && queue.length === 0) {
      const needs = shuffle(POOL.filter((p) => p.type === "need")).slice(0, 12);
      const wants = shuffle(POOL.filter((p) => p.type === "want")).slice(0, 12);
      setQueue(shuffle([...needs, ...wants]));
    }
  }, [started, queue.length]);

  // Countdown
  useEffect(() => {
    if (!started || done) return;
    if (seconds <= 0) { setDone(true); return; }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, started, done]);

  // End-of-game XP & badges
  useEffect(() => {
    if (!done || xpGiven.current) return;
    xpGiven.current = true;
    const total = decisions.length || 1;
    const correctCount = decisions.filter((d) => d.correct).length;
    const accuracy = Math.round((correctCount / total) * 100);
    const xp = 50 + correctCount * 15; // +15 per correct decision
    if (accuracy >= 70) sfx.win(); else sfx.loss();
    awardXp(xp, `Spending round: ${accuracy}% accuracy`);
    if (accuracy >= 85) unlockBadge("impulse_master");
    if (correctCount >= 1) unlockBadge("first_budget");
  }, [done, decisions]);

  // Auto-clear flash
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [flash]);

  function decide(choice: "buy" | "save") {
    if (done || !started) return;
    const item = queue[index];
    if (!item) return;
    const correct = (item.type === "need" && choice === "buy") || (item.type === "want" && choice === "save");
    if (correct) { sfx.coin(); setScore((s) => s + 10); }
    else sfx.buzz();
    setDecisions((d) => [...d, { item, correct, choice }]);
    setFlash({ correct, msg: correct ? (item.type === "need" ? "Correct — that's a need!" : "Smart — wants can wait.") : (item.type === "need" ? "Oops — you need this." : "Impulse alert — that was a want.") });
    setIndex((i) => (i + 1) % queue.length);
  }

  function start() {
    setSeconds(SECONDS); setIndex(0); setScore(0); setDecisions([]); setDone(false);
    xpGiven.current = false;
    setQueue([]); setStarted(true);
  }
  function reset() { setStarted(false); setQueue([]); }

  const current = queue[index];
  const correctCount = decisions.filter((d) => d.correct).length;
  const accuracy = decisions.length ? Math.round((correctCount / decisions.length) * 100) : 0;
  const pct = (seconds / SECONDS) * 100;
  const timerColor = seconds <= 5 ? "text-destructive" : seconds <= 10 ? "text-honey-deep" : "text-success";

  if (!started) {
    return (
      <div className="text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-honey text-3xl text-primary-foreground shadow-glow">🛍️</div>
        <h2 className="mt-4 text-2xl">Impulse Spending Challenge</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          15 seconds. Items appear one at a time. Tap <b>Save Money</b> for wants and <b>Buy</b> for needs. Don't get tricked.
        </p>
        <Button onClick={start} size="lg" className="mt-6 rounded-full">Start Challenge</Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md text-center">
        <h2 className="text-2xl">Time's up!</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat label="Score" value={score} />
          <Stat label="Decisions" value={decisions.length} />
          <Stat label="Accuracy" value={`${accuracy}%`} />
        </div>
        <div className="mt-4 rounded-2xl bg-accent p-4 text-left">
          <div className="text-sm font-semibold">{accuracy >= 85 ? "🔥 Impulse Master!" : accuracy >= 60 ? "🙂 Solid round." : "🤔 Slow down next time — wants are sneaky."}</div>
          <div className="mt-1 text-xs text-muted-foreground">+{50 + correctCount * 15} XP earned.</div>
        </div>
        <div className="mt-5 flex gap-2">
          <Button onClick={start} className="flex-1 rounded-full">Play again</Button>
          <Button onClick={reset} variant="outline" className="flex-1 rounded-full">Exit</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Decisions: <b className="text-foreground">{decisions.length}</b></span>
            <span>Score: <b className="text-foreground">{score}</b></span>
            <span>Accuracy: <b className="text-foreground">{accuracy}%</b></span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-gradient-honey transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 font-bold tabular-nums ${timerColor}`}>
          <TimerIcon className="mr-1 h-3.5 w-3.5" />{seconds}
        </div>
      </div>

      {current && (
        <div key={`${current.id}-${index}-${decisions.length}`} className="rounded-3xl border bg-card p-6 text-center shadow-soft animate-scale-in">
          <div className="text-7xl">{current.emoji}</div>
          <h3 className="mt-3 text-xl font-semibold">{current.name}</h3>
          <p className="mt-1 text-xs italic text-muted-foreground">"{current.scenario}"</p>
          <div className="mt-3 text-2xl font-bold text-honey-deep">{current.price} coins</div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button onClick={() => decide("save")} variant="outline" size="lg" className="rounded-full">
              <PiggyBank className="mr-2 h-4 w-4" /> Save Money
            </Button>
            <Button onClick={() => decide("buy")} size="lg" className="rounded-full">
              <ShoppingBag className="mr-2 h-4 w-4" /> Buy
            </Button>
          </div>
        </div>
      )}

      {flash && (
        <div
          className={`fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2 text-sm font-semibold shadow-glow animate-in fade-in slide-in-from-bottom-2 ${
            flash.correct ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"
          }`}
        >
          {flash.correct ? <Check className="mr-1 inline h-4 w-4" /> : <AlertCircle className="mr-1 inline h-4 w-4" />}
          {flash.msg}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl bg-accent p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-xl font-bold tabular-nums">{value}</div>
    </div>
  );
}
