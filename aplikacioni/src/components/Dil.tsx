"use client";

import { signOut } from "next-auth/react";

export default function Dil() {
  return (
    <button
      className="action action--secondary"
      onClick={() => signOut({ callbackUrl: "/panel" })}
    >
      Dil
    </button>
  );
}
