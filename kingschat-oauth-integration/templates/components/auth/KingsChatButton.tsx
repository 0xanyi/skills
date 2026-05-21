"use client";

import { useState } from "react";

// Simple link-styled button that kicks off the KingsChat OAuth flow.
// We use a plain <a href="..."> + onClick guard rather than next-auth's signIn() because
// KingsChat doesn't go through the NextAuth provider pipeline — it has its own start route.
export function KingsChatButton({
  callbackUrl,
  className = "",
}: {
  callbackUrl?: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const href = `/api/auth/kingschat-signin${
    callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
  }`;

  return (
    <a
      href={href}
      onClick={() => setLoading(true)}
      className={
        className ||
        "block w-full text-center bg-[#5B21B6] hover:bg-[#4c1d95] text-white px-4 py-2 rounded transition"
      }
      style={{ textDecoration: "none" }}
    >
      {loading ? "Connecting…" : "Sign in with KingsChat"}
    </a>
  );
}
