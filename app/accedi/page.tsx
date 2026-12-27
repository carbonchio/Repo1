import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GoogleButton } from "@/components/google-button";
import { LoginWindow } from "@/components/scenes";
import { getMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Accedi" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getMember()) redirect("/");
  const { error } = await searchParams;
  return (
    <div className="signin">
      <LoginWindow />
      <div className="signin-text">
        <h1 className="plate">VoteTheSong</h1>
        <p>Il gruppo propone, vota e sceglie la prossima canzone da suonare.</p>
        {error && (
          <p className="error" role="alert">
            {error === "AccessDenied"
              ? "Questo account Google non è nell’elenco del gruppo. Entra con un altro account o fai aggiungere la tua email."
              : "L’accesso con Google non è riuscito. Riprova."}
          </p>
        )}
        <GoogleButton />
      </div>
    </div>
  );
}
