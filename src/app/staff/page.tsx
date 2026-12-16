"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ACTIVITY_TYPES } from "@/lib/constants";

interface Gym {
  id: number;
  name: string;
}

interface Staff {
  id: number;
  name: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function StaffPage() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);

  const [staffId, setStaffId] = useState("");
  const [gymId, setGymId] = useState("");
  const [activityType, setActivityType] = useState("");
  const [date, setDate] = useState(todayIso());
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/gyms").then((r) => r.json()),
      fetch("/api/staff").then((r) => r.json()),
    ])
      .then(([gymsData, staffData]) => {
        setGyms(gymsData);
        setStaff(staffData);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/activity-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: Number(staffId), gymId: Number(gymId), activityType, date, quantity, note }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Something went wrong." });
        return;
      }
      setMessage({ type: "success", text: "Activity recorded. Thank you!" });
      setActivityType("");
      setQuantity(1);
      setNote("");
    } catch {
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-700">
          ← Back to home
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-zinc-900">Log an activity</h1>
        <p className="mt-1 text-sm text-zinc-600">No password needed — just choose your name and fill in today&apos;s record.</p>

        {loading ? (
          <p className="mt-8 text-zinc-500">Loading…</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div>
              <label className="block text-sm font-medium text-zinc-700">Your name</label>
              <select
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="" disabled>
                  Choose your name
                </option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">Gym</label>
              <select
                required
                value={gymId}
                onChange={(e) => setGymId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="" disabled>
                  Choose gym
                </option>
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">Activity</label>
              <select
                required
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="" disabled>
                  Choose activity
                </option>
                {ACTIVITY_TYPES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700">How many sessions</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">Note (optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. client name, anything worth noting"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {message && (
              <p className={message.type === "success" ? "text-sm text-emerald-600" : "text-sm text-red-600"}>
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Save record"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
