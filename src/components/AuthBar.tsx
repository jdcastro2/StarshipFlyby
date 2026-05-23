"use client";

import { useTransition } from "react";

type Props = {
  authed: boolean;
  email?: string | null;
  signInAction: () => Promise<void>;
  signOutAction: () => Promise<void>;
};

export function AuthBar({ authed, email, signInAction, signOutAction }: Props) {
  const [pending, start] = useTransition();

  return (
    <div className="absolute right-5 top-5 z-10 flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300 backdrop-blur">
      {authed ? (
        <>
          <span className="hidden sm:inline text-slate-400">{email}</span>
          <button
            disabled={pending}
            onClick={() => start(() => signOutAction())}
            className="rounded-full bg-slate-200/10 px-3 py-1 text-slate-100 hover:bg-slate-200/20 disabled:opacity-50"
          >
            Salir
          </button>
        </>
      ) : (
        <button
          disabled={pending}
          onClick={() => start(() => signInAction())}
          className="rounded-full bg-flag px-3 py-1 font-semibold text-black hover:brightness-110 disabled:opacity-50"
        >
          Conectar Google Calendar
        </button>
      )}
    </div>
  );
}
