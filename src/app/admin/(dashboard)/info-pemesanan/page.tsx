import React from "react";
import { getStoreSetting } from "@/lib/data";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSetting();
  return <AdminSettingsClient initialSettings={settings} />;
}
