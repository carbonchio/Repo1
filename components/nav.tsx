"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Mark } from "./ornaments";
import { ThemePicker } from "./theme";

const PAGES = [
  ["/", "Classifica"],
  ["/voti", "I miei voti"],
  ["/canzoni", "Le mie canzoni"],
] as const;

export function Nav({ name }: { name: string }) {
  const pathname = usePathname();
  return (
    <header className="bar">
      <div className="bar-inner">
        <span className="logo">
          <Mark />
          VoteTheSong
        </span>
        <nav aria-label="Pagine">
          {PAGES.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              <i className="bulb" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="who">
          <ThemePicker />
          <span className="name">{name}</span>
          <button type="button" className="quiet on-dark" onClick={() => signOut({ callbackUrl: "/accedi" })}>
            Esci
          </button>
        </div>
      </div>
    </header>
  );
}
