import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          LA Elite Fitness &amp; Power House
        </h1>
        <p className="mt-3 text-lg text-zinc-600">Gym management &amp; activity tracking</p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <Link
            href="/staff"
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="text-4xl">🏋️</span>
            <span className="text-xl font-semibold text-zinc-900">Staff</span>
            <span className="text-sm text-zinc-500">Log today&apos;s PT, Group, Reformer or Kids activity</span>
          </Link>

          <Link
            href="/owner"
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="text-4xl">🔒</span>
            <span className="text-xl font-semibold text-zinc-900">Owner / Admin</span>
            <span className="text-sm text-zinc-500">Income, costs and statistics (password required)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
