import { auth, signIn, signOut } from "@/auth";
import { Flyby } from "@/components/Flyby";
import { AuthBar } from "@/components/AuthBar";

export default async function Home() {
  const session = await auth();
  const authed = Boolean(session?.user);

  async function doSignIn() {
    "use server";
    await signIn("google", { redirectTo: "/" });
  }
  async function doSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <main className="relative h-screen w-screen">
      <AuthBar
        authed={authed}
        email={session?.user?.email}
        signInAction={doSignIn}
        signOutAction={doSignOut}
      />
      <Flyby authed={authed} initialFlag={authed ? "Cargando agenda…" : "Call with Jack in 5 minutes"} />
    </main>
  );
}
