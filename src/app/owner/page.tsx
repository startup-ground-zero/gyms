import { getSession } from "@/lib/auth";
import OwnerNav from "@/components/OwnerNav";
import DashboardClient from "./DashboardClient";

export default async function OwnerDashboardPage() {
  const session = await getSession();
  if (!session) return null; // proxy redirects before this can render

  return (
    <div className="flex flex-1 flex-col bg-gradient-to-b from-zinc-100 to-zinc-50">
      <OwnerNav session={session} active="/owner" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <DashboardClient />
      </main>
    </div>
  );
}
