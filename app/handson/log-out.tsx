"use client";

import { signOut } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function LogOut() {
  return (
    <Button
      variant="outline"
      className="self-start"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Log out
    </Button>
  );
}
