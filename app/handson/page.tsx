/**
 * Where the sign-in sends people (auth_sdk's middleware: / goes to /handson).
 * Without this page logging in ended in "page not found" (agent queue item 664).
 *
 * An administrator goes to /admin. The hosting control panel
 * (/handson/control/rpanel) doesn't open yet, so nobody is sent there.
 */
import { redirect } from "next/navigation";

import { getPlatformSession } from "@/app/services/base/session";

import { LogOut } from "./log-out";

export const dynamic = "force-dynamic";

export default async function SignedInHome() {
  const roles = (await getPlatformSession())?.user?.roles ?? [];
  if (roles.includes("System Manager") || roles.includes("Administrator"))
    redirect("/admin");
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">You are logged in</h1>
      <p className="text-muted-foreground">
        This website has no pages for your account yet.
      </p>
      <LogOut />
    </main>
  );
}
