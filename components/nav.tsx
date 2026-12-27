"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Gear } from "./gear";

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
          <Gear teeth={12} metal="brass" />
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
          <span>{name}</span>
          <button type="button" className="quiet on-dark" onClick={() => signOut({ callbackUrl: "/accedi" })}>
            Esci
          </button>
        </div>
      </div>
    </header>
  );
}
