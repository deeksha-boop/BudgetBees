import { Bee } from "./Bee";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/60 bg-background/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <Bee className="h-8 w-8" />
            <span className="text-lg font-bold">
              Budget<span className="text-gradient-honey">Bees</span>
            </span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Learn money management the playful way. Earn coins, dodge crises, build a portfolio.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Quick Links</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>About</li>
            <li>How it works</li>
            <li>FAQ</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Contact</h4>
          <p className="text-sm text-muted-foreground">hello@budgetbees.app</p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} BudgetBees. Buzz responsibly.
      </div>
    </footer>
  );
}
