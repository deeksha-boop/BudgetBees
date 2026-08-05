import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted, sfx } from "@/lib/sound";

export function SoundToggle({ className = "" }: { className?: string }) {
  const [muted, setM] = useState(false);
  useEffect(() => {
    setM(isMuted());
    const h = (e: Event) => setM((e as CustomEvent).detail);
    window.addEventListener("bb:mute", h as EventListener);
    return () => window.removeEventListener("bb:mute", h as EventListener);
  }, []);
  return (
    <button
      onClick={() => { const v = !muted; setMuted(v); if (!v) sfx.click(); }}
      className={`rounded-full p-2 hover:bg-accent transition-colors ${className}`}
      aria-label={muted ? "Unmute" : "Mute"}
      title={muted ? "Sounds off" : "Sounds on"}
    >
      {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    </button>
  );
}
