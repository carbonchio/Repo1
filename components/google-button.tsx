"use client";

import { signIn } from "next-auth/react";

export function GoogleButton() {
  return (
    <button type="button" className="primary big" onClick={() => signIn("google", { callbackUrl: "/" })}>
      Accedi con Google
    </button>
  );
}
