import { auth } from "@/auth";
import { OverlayClient } from "@/components/OverlayClient";

export const dynamic = "force-dynamic";

export default async function OverlayPage() {
  const session = await auth();
  const authed = Boolean(session?.user);
  return <OverlayClient authed={authed} email={session?.user?.email ?? null} />;
}
