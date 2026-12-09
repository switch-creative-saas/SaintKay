import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/supabase/server";
import { MultiSportDashboard } from "@/components/multi-sport-dashboard";
import { getAdminPath, getAdminSlug } from "@/lib/admin-path";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: { adminSlug: string } }) {
  if (params.adminSlug !== getAdminSlug()) notFound();
  if (!await isAdmin()) redirect(getAdminPath() + "/login");
  return <MultiSportDashboard adminPath={getAdminPath()} />;
}
