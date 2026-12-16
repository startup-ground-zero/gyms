"use client";

import { useEffect, useState } from "react";
import { SUGGESTED_COST_CATEGORIES, SUGGESTED_INCOME_CATEGORIES } from "@/lib/constants";

interface Gym {
  id: number;
  name: string;
}

interface Transaction {
  id: number;
  gymId: number;
  gym: Gym;
  type: "INCOME" | "COST";
  category: string;
  amount: number;
  date: string;
  note: string | null;
  enteredBy: string;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatEuro(value: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(value);
}

const emptyForm = {
  gymId: "",
  type: "INCOME" as "INCOME" | "COST",
  category: "",
  amount: "",
  date: todayIso(),
  note: "",
};

export default function FinanceClient() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [gymFilter, setGymFilter] = useState("all");

  function loadTransactions(filter = gymFilter) {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("gymId", filter);
    fetch(`/api/transactions?${params.toString()}`)
      .then((r) => r.json())
      .then(setTransactions);
  }

  useEffect(() => {
    Promise.all([fetch("/api/gyms").then((r) => r.json()), fetch("/api/transactions").then((r) => r.json())])
      .then(([gymsData, txData]) => {
        setGyms(gymsData);
        setTransactions(txData);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTransactions(gymFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gymFilter]);

  function startEdit(t: Transaction) {
    setEditingId(t.id);
    setForm({
      gymId: String(t.gymId),
      type: t.type,
      category: t.category,
      amount: String(t.amount),
      date: t.date.slice(0, 10),
      note: t.note ?? "",
    });
    setMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const payload = {
        gymId: Number(form.gymId),
        type: form.type,
        category: form.category,
        amount: Number(form.amount),
        date: form.date,
        note: form.note,
      };
      const response = await fetch(editingId ? `/api/transactions/${editingId}` : "/api/transactions", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Something went wrong." });
        return;
      }
      setMessage({ type: "success", text: editingId ? "Entry updated." : "Entry added." });
      cancelEdit();
      loadTransactions();
    } catch {
      setMessage({ type: "error", text: "Could not reach the server." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    const response = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (response.ok) {
      loadTransactions();
    }
  }

  const categorySuggestions = form.type === "INCOME" ? SUGGESTED_INCOME_CATEGORIES : SUGGESTED_COST_CATEGORIES;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Income &amp; costs</h1>
        <p className="mt-1 text-sm text-zinc-600">Record what each income is from, and what each cost is for.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          {(["INCOME", "COST"] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setForm((f) => ({ ...f, type: t, category: "" }))}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                form.type === t ? (t === "INCOME" ? "bg-emerald-600 text-white" : "bg-red-600 text-white") : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {t === "INCOME" ? "Income" : "Cost"}
            </button>
          ))}
          {editingId && (
            <span className="ml-auto rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              Editing entry #{editingId}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Gym</label>
            <select
              required
              value={form.gymId}
              onChange={(e) => setForm((f) => ({ ...f, gymId: e.target.value }))}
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
            <label className="block text-sm font-medium text-zinc-700">
              {form.type === "INCOME" ? "What is this income from?" : "What is this cost for?"}
            </label>
            <input
              required
              list="category-suggestions"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              placeholder={form.type === "INCOME" ? "e.g. Memberships" : "e.g. Rent"}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
            <datalist id="category-suggestions">
              {categorySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Amount (€)</label>
            <input
              type="number"
              min={0.01}
              step={0.01}
              required
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-zinc-700">Note (optional)</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {message && (
          <p className={message.type === "success" ? "text-sm text-emerald-600" : "text-sm text-red-600"}>{message.text}</p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? "Saving…" : editingId ? "Update entry" : "Add entry"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-lg border border-zinc-300 px-4 py-2.5 font-medium text-zinc-700 hover:bg-zinc-100">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">Recent entries</h2>
          <select
            value={gymFilter}
            onChange={(e) => setGymFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Both gyms</option>
            {gyms.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="mt-4 text-zinc-500">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">No entries yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Gym</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Entered by</th>
                  <th className="py-2 pr-3"></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-zinc-100">
                    <td className="py-2 pr-3 whitespace-nowrap">{t.date.slice(0, 10)}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{t.gym.name}</td>
                    <td className="py-2 pr-3">
                      <span className={t.type === "INCOME" ? "text-emerald-600" : "text-red-600"}>
                        {t.type === "INCOME" ? "Income" : "Cost"}
                      </span>
                    </td>
                    <td className="py-2 pr-3">{t.category}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{formatEuro(t.amount)}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{t.enteredBy}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <button onClick={() => startEdit(t)} className="mr-2 text-xs font-medium text-emerald-600 hover:underline">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(t.id)} className="text-xs font-medium text-red-600 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
