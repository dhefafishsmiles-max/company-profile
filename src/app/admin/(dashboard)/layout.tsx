import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentAdminUser } from "@/lib/supabase/admin-auth";
import { AdminToastProvider } from "@/components/admin/AdminToastContext";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentAdminUser();
  if (!session) {
    redirect("/admin/login");
  }

  let pendingCount = 0;
  try {
    pendingCount = await prisma.testimonial.count({
      where: { status: "PENDING" },
    });
  } catch {
    pendingCount = 0;
  }

  return (
    <AdminToastProvider>
      <AdminShell
        profile={session.profile}
        pendingTestimonialsCount={pendingCount}
      >
        {children}
      </AdminShell>
    </AdminToastProvider>
  );
}
