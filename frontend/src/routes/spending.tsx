import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { SpendingGame } from "@/components/games/SpendingGame";

export const Route = createFileRoute("/spending")({
  head: () => ({ meta: [{ title: "Impulse Spending — BudgetBees" }] }),
  component: () => (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <SpendingGame />
      </div>
    </AppLayout>
  ),
});
