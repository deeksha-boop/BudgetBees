import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { InvestmentGame } from "@/components/games/InvestmentGame";

export const Route = createFileRoute("/invest")({
  head: () => ({ meta: [{ title: "Investment Simulator — BudgetBees" }] }),
  component: () => (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <InvestmentGame />
      </div>
    </AppLayout>
  ),
});
