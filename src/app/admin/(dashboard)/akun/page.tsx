import React from "react";
import { redirect } from "next/navigation";
import { getCurrentAdminUser } from "@/lib/supabase/admin-auth";
import { AdminAccountClient } from "@/components/admin/AdminAccountClient";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const session = await getCurrentAdminUser();
  if (!session) {
    redirect("/admin/login");
  }
  return <AdminAccountClient initialProfile={session.profile} />;
}
