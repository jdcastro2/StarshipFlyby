import { NextResponse } from "next/server";
import { google } from "googleapis";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export type NextMeeting = {
  id: string;
  title: string;
  start: string;
  end: string;
  minutesUntilStart: number;
  isLive: boolean;
  hangoutLink?: string | null;
  location?: string | null;
};

export type NextMeetingResponse =
  | { state: "unauthenticated" }
  | { state: "error"; message: string }
  | { state: "empty"; checkedAt: string }
  | { state: "ok"; meeting: NextMeeting; checkedAt: string };

export async function GET(): Promise<NextResponse<NextMeetingResponse>> {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ state: "unauthenticated" });
  }
  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json({ state: "error", message: "Sesión expirada. Vuelve a entrar." });
  }

  try {
    const oauth = new google.auth.OAuth2();
    oauth.setCredentials({ access_token: session.accessToken });
    const calendar = google.calendar({ version: "v3", auth: oauth });

    const now = new Date();
    const horizon = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 2); // 2 days

    const list = await calendar.events.list({
      calendarId: "primary",
      timeMin: now.toISOString(),
      timeMax: horizon.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 10,
    });

    const events = list.data.items ?? [];
    const upcoming = events.find((e) => {
      if (e.status === "cancelled") return false;
      const startStr = e.start?.dateTime ?? e.start?.date;
      const endStr = e.end?.dateTime ?? e.end?.date;
      if (!startStr || !endStr) return false;
      // skip all-day events with no time component
      if (!e.start?.dateTime) return false;
      return new Date(endStr).getTime() > now.getTime();
    });

    if (!upcoming) {
      return NextResponse.json({ state: "empty", checkedAt: now.toISOString() });
    }

    const startStr = upcoming.start!.dateTime!;
    const endStr = upcoming.end?.dateTime ?? startStr;
    const start = new Date(startStr);
    const end = new Date(endStr);
    const minutesUntilStart = Math.round((start.getTime() - now.getTime()) / 60000);

    return NextResponse.json({
      state: "ok",
      checkedAt: now.toISOString(),
      meeting: {
        id: upcoming.id ?? "",
        title: upcoming.summary ?? "(Sin título)",
        start: start.toISOString(),
        end: end.toISOString(),
        minutesUntilStart,
        isLive: minutesUntilStart <= 0,
        hangoutLink: upcoming.hangoutLink ?? null,
        location: upcoming.location ?? null,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Calendar fetch failed";
    return NextResponse.json({ state: "error", message }, { status: 500 });
  }
}
