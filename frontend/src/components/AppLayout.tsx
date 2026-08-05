import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Tutorial } from "./Tutorial";
import { LevelUpModal } from "./LevelUpModal";
import { Toaster } from "@/components/ui/sonner";
import { useSyncProgress } from "@/hooks/useBackendProgress";

export function AppLayout({ children, coins }: { children: React.ReactNode; coins?: number }) {
  // Syncs XP/badge events from the local game engine to the backend (fire-and-forget)
  useSyncProgress();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar coins={coins} />
      <main className="flex-1">{children}</main>
      <Footer />
      <Tutorial />
      <LevelUpModal />
      <Toaster />
    </div>
  );
}
