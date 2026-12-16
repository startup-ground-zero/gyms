import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import type { SessionPayload } from "@/lib/session";

const TABS = [
  { href: "/owner", label: "Dashboard" },
  { href: "/owner/finance", label: "Income & Costs" },
  { href: "/owner/staff-management", label: "Staff" },
  { href: "/owner/export", label: "Export" },
];

export default function OwnerNav({ session, active }: { session: SessionPayload; active: string }) {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div>
          <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-700">
            ← Home
          </Link>
          <p className="text-lg font-bold text-zinc-900">Owner / Admin area</p>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                active === tab.href
                  ? "bg-emerald-600 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-600">
            Signed in as <span className="font-semibold">{session.name}</span>
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
