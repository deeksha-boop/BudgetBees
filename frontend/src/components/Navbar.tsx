import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, User, Settings } from "lucide-react";
import { Bee } from "./Bee";
import { CoinCounter } from "./CoinCounter";
import { SoundToggle } from "./SoundToggle";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/games", label: "Games" },
  { to: "/calculators", label: "Calculators" },
  { to: "/progress", label: "Progress" },
  { to: "/results", label: "Results" },
] as const;

export function Navbar({ coins = 5000 }: { coins?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <Bee className="h-9 w-9" />
          <span className="text-lg font-bold">
            Budget<span className="text-gradient-honey">Bees</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-accent text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CoinCounter value={coins} className="hidden sm:inline-flex" />
          <SoundToggle className="hidden md:inline-flex" />
          <Link to="/profile" className="hidden rounded-full p-2 hover:bg-accent md:inline-flex" aria-label="Profile">
            <User className="h-5 w-5" />
          </Link>
          <Link to="/settings" className="hidden rounded-full p-2 hover:bg-accent md:inline-flex" aria-label="Settings">
            <Settings className="h-5 w-5" />
          </Link>
          <button
            className="rounded-full p-2 hover:bg-accent md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            {[...links, { to: "/profile" as const, label: "Profile" }, { to: "/settings" as const, label: "Settings" }].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
