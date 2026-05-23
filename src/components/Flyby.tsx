"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Starship } from "./Starship";
import { Starfield } from "./Starfield";
import type { NextMeetingResponse } from "@/app/api/next-meeting/route";

type Props = {
  initialFlag?: string;
  authed: boolean;
};

const POLL_MS = 30_000;

export function Flyby({ initialFlag = "Standing by…", authed }: Props) {
  const [flag, setFlag] = useState(initialFlag);
  const [statusLine, setStatusLine] = useState<string>(
    authed ? "Conectando con Google Calendar…" : "Inicia sesión para ver tu próxima reunión"
  );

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
          setStatusLine(
            data.meeting.isLive
              ? `En curso · termina ${formatClock(new Date(data.meeting.end))}`
              : `Empieza ${formatClock(new Date(data.meeting.start))} · en ${data.meeting.minutesUntilStart} min`
          );
        } else if (data.state === "empty") {
          setFlag("Sin reuniones próximas ✨");
          setStatusLine("Tu cielo está despejado.");
        } else if (data.state === "unauthenticated") {
          setFlag("Inicia sesión con Google");
          setStatusLine("Necesito acceso a tu calendario.");
        } else {
          setFlag("Error de calendario");
          setStatusLine(data.message ?? "Reintentando…");
        }
      } catch {
        if (cancelled) return;
        setStatusLine("Reintentando…");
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
    <div className="relative h-screen w-screen overflow-hidden">
      <Starfield count={120} />

      {/* Horizon glow band */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 h-40 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(ellipse 60% 100% at center, rgba(80,140,255,0.18), rgba(0,0,0,0) 70%)",
          filter: "blur(4px)",
        }}
      />

      <motion.div
        className="absolute top-1/2 -translate-y-1/2"
        initial={{ x: "-30vw" }}
        animate={{ x: "120vw" }}
        transition={{
          duration: 14,
          ease: "linear",
          repeat: Infinity,
          repeatDelay: 1.2,
        }}
      >
        <Starship flagText={flag} />
      </motion.div>

      <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-center text-sm text-slate-400">
        <div className="font-mono uppercase tracking-[0.25em] text-slate-500">Starship Flyby</div>
        <div className="mt-1 text-slate-300">{statusLine}</div>
      </div>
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

function formatClock(d: Date) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
