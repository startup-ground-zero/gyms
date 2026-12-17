import { getSession } from "@/lib/auth";
import OwnerNav from "@/components/OwnerNav";
import StaffManagementClient from "./StaffManagementClient";

export default async function StaffManagementPage() {
  const session = await getSession();
  if (!session) return null;

  return (
    <div className="flex flex-1 flex-col bg-gradient-to-b from-zinc-100 to-zinc-50">
      <OwnerNav session={session} active="/owner/staff-management" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <StaffManagementClient />
      </main>
    </div>
  );
}
