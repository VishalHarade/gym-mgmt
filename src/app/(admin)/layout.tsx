import React from "react";
import Sidebar from "@/components/Sidebar";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <div className="min-h-screen md:flex bg-zinc-950">
      <Sidebar adminName={session?.name} />
      <main className="flex-1 flex flex-col min-h-screen md:h-screen md:overflow-y-auto bg-zinc-950">
        {children}
      </main>
    </div>
  );
}
