"use client";

import { useEffect, useState } from "react";

interface Gym {
  id: number;
  name: string;
}

export default function ExportClient() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [gymId, setGymId] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    fetch("/api/gyms")
      .then((r) => r.json())
      .then(setGyms);
  }, []);

  function buildQuery() {
    const params = new URLSearchParams();
    if (gymId !== "all") params.set("gymId", gymId);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    return params.toString();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Export data</h1>
        <p className="mt-1 text-sm text-zinc-600">Download income/cost entries or staff activity logs as CSV (opens in Excel).</p>
      </div>

      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Gym</label>
            <select
              value={gymId}
              onChange={(e) => setGymId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Both gyms</option>
              {gyms.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">From</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">To</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={`/api/export/transactions?${buildQuery()}`}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-700"
          >
            Download income &amp; costs (CSV)
          </a>
          <a
            href={`/api/export/activity-logs?${buildQuery()}`}
            className="rounded-lg bg-zinc-800 px-4 py-2.5 font-medium text-white transition hover:bg-zinc-900"
          >
            Download activity logs (CSV)
          </a>
        </div>
      </div>
    </div>
  );
}
