import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — BudgetBees" }] }),
  component: Settings,
});

function Settings() {
  const [name, setName] = useState("Worker Bee");
  const [email, setEmail] = useState("worker.bee@budgetbees.app");
  const [sound, setSound] = useState(true);
  const [notify, setNotify] = useState(true);
  const [dark, setDark] = useState(false);

  return (
    <AppLayout coins={6100}>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl">Settings</h1>
        <p className="text-muted-foreground">Customize your hive.</p>

        <section className="mt-8 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Account</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Display name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Preferences</h2>
          <div className="mt-4 space-y-4">
            <Toggle label="Sound effects" desc="Coin chimes and game audio." checked={sound} onChange={setSound} />
            <Toggle label="Email notifications" desc="Weekly progress recap." checked={notify} onChange={setNotify} />
            <Toggle label="Dark mode" desc="Easier on the eyes at night." checked={dark} onChange={setDark} />
          </div>
        </section>

        <section className="mt-6 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Game</h2>
          <p className="mt-2 text-sm text-muted-foreground">Reset progress to start a new 3-month simulation.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/onboarding">
              <Button variant="outline" className="rounded-full">Reset progress</Button>
            </Link>
            <Button variant="destructive" className="rounded-full">Delete account</Button>
          </div>
        </section>

        <div className="mt-8 flex justify-end">
          <Button className="rounded-full" size="lg">Save changes</Button>
        </div>
      </div>
    </AppLayout>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="font-medium">{label}</div>
        <div className="text-sm text-muted-foreground">{desc}</div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
