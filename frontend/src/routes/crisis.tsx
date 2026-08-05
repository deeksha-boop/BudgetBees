import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { CrisisGame } from "@/components/games/CrisisGame";

export const Route = createFileRoute("/crisis")({
  head: () => ({ meta: [{ title: "Crisis Challenge — BudgetBees" }] }),
  component: () => (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <CrisisGame />
      </div>
    </AppLayout>
  ),
});
