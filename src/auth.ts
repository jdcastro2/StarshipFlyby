import NextAuth, { type DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: "RefreshAccessTokenError";
    user: DefaultSession["user"];
  }
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: "RefreshAccessTokenError";
  }
}

const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
].join(" ");

type AppToken = {
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpires?: number;
  error?: "RefreshAccessTokenError";
} & Record<string, unknown>;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: GOOGLE_SCOPES,
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      const t = token as AppToken;

      if (account) {
        t.accessToken = account.access_token ?? undefined;
        t.refreshToken = account.refresh_token ?? undefined;
        const expiresAtSec =
          typeof account.expires_at === "number"
            ? account.expires_at
            : Math.floor(Date.now() / 1000) + 3600;
        t.accessTokenExpires = expiresAtSec * 1000;
        return t;
      }

      if (t.accessTokenExpires && Date.now() < t.accessTokenExpires - 60_000) {
        return t;
      }
      if (!t.refreshToken) return t;

      try {
        const res = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            grant_type: "refresh_token",
            refresh_token: t.refreshToken,
          }),
        });
        const data = (await res.json()) as {
          access_token: string;
          expires_in: number;
          refresh_token?: string;
        };
        if (!res.ok) throw new Error("refresh_failed");
        t.accessToken = data.access_token;
        t.accessTokenExpires = Date.now() + data.expires_in * 1000;
        t.refreshToken = data.refresh_token ?? t.refreshToken;
        return t;
      } catch {
        t.error = "RefreshAccessTokenError";
        return t;
      }
    },
    async session({ session, token }) {
      const t = token as AppToken;
      session.accessToken = t.accessToken;
      session.error = t.error;
      return session;
    },
  },
});
