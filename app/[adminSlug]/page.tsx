import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyAdminSession } from "@/lib/admin-session";
import { MultiSportDashboard } from "@/components/multi-sport-dashboard";
import { getAdminPath, getAdminSlug } from "@/lib/admin-path";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: { adminSlug: string } }) {
  if (params.adminSlug !== getAdminSlug()) notFound();
  if (!await verifyAdminSession(cookies().get("admin_session")?.value)) redirect(getAdminPath() + "/login");
  return <MultiSportDashboard adminPath={getAdminPath()} />;
}
