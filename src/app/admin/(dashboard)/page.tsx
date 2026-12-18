import React from "react";
import { buildAdminAnalytics } from "@/app/api/admin/analytics/route";
import { AdminAnalyticsClient } from "@/components/admin/AdminAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const initialData = await buildAdminAnalytics(7);
  return <AdminAnalyticsClient initialData={initialData} />;
}
