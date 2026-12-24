"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";

const tabs = [
  { href: "/stores", label: "Pet Stores" },
  { href: "/clinics", label: "Vet Clinics" },
  { href: "/pets", label: "My Pets" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useUser();

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/stores");
  }

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/stores" className="text-xl font-bold text-emerald-700">
          Mipets
        </Link>
        <nav className="flex items-center gap-1">
          {tabs.map((tab) => {
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
          {!loading &&
            (user ? (
              <button
                onClick={logOut}
                className="ml-2 text-sm text-zinc-600 hover:underline"
              >
                Log out
              </button>
            ) : (
              <Link
                href="/login"
                className="ml-2 text-sm text-emerald-700 hover:underline"
              >
                Log in
              </Link>
            ))}
        </nav>
      </div>
    </header>
  );
}
