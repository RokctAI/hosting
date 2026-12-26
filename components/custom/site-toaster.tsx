"use client";

// Draws the messages the pages send with sonner's `toast` ("Invalid
// credentials", "Thank you", ...). Without one mounted a wrong password
// answered nothing at all. Host-owned, mounted once in app/layout.tsx.
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function SiteToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="top-center"
      theme={resolvedTheme === "light" ? "light" : "dark"}
    />
  );
}
