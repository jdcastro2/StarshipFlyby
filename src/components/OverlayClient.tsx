"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Starship } from "./Starship";
import type { NextMeetingResponse } from "@/app/api/next-meeting/route";

declare global {
  interface Window {
    flyby?: {
      isElectron: boolean;
      setAuthState: (authed: boolean) => void;
      openExternal: (url: string) => void;
    };
  }
}

const POLL_MS = 30_000;

type Props = { authed: boolean; email: string | null };

export function OverlayClient({ authed, email }: Props) {
  const [flag, setFlag] = useState(authed ? "Cargando agenda…" : "Conecta Google Calendar");

  useEffect(() => {
    // Tell the Electron main process whether to keep the window click-through.
    // Outside Electron this is a harmless no-op.
    window.flyby?.setAuthState(authed);
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await fetch("/api/next-meeting", { cache: "no-store" });
        const data: NextMeetingResponse = await res.json();
        if (cancelled) return;
        if (data.state === "ok") {
          setFlag(formatFlag(data.meeting.title, data.meeting.minutesUntilStart, data.meeting.isLive));
        } else if (data.state === "empty") {
          setFlag("Cielo despejado ✨");
        } else if (data.state === "unauthenticated") {
          setFlag("Conecta Google Calendar");
        } else {
          setFlag("Error de calendario");
        }
      } catch {
        /* network blip — keep last flag */
      }
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [authed]);

  return (
    <div className="overlay-stage">
      <motion.div
        className="overlay-rocket"
        initial={{ x: "-30vw" }}
        animate={{ x: "120vw" }}
        transition={{ duration: 14, ease: "linear", repeat: Infinity, repeatDelay: 1.2 }}
      >
        <Starship flagText={flag} />
      </motion.div>

      {!authed && (
        <div className="overlay-signin">
          <a
            href="/api/auth/signin/google?callbackUrl=/overlay"
            className="rounded-full bg-flag px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-black/40 hover:brightness-110"
          >
            Conectar Google Calendar
          </a>
          <p className="mt-2 text-xs text-white/70">
            {email ?? "Necesito acceso de lectura a tu calendario para mostrar tus reuniones."}
          </p>
        </div>
      )}
    </div>
  );
}

function formatFlag(title: string, minutes: number, live: boolean) {
  if (live) return `${title} · ahora`;
  if (minutes <= 1) return `${title} · en 1 min`;
  if (minutes < 60) return `${title} · en ${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${title} · en ${h}h` : `${title} · en ${h}h ${m}m`;
}
