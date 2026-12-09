import { Metadata } from "next";
import { adminEmail } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { AdminLogin } from "@/components/admin-login";
import { getAdminPath, getAdminSlug } from "@/lib/admin-path";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLoginPage({ params }: { params: { adminSlug: string } }) {
  if (params.adminSlug !== getAdminSlug()) notFound();
  return <AdminLogin email={adminEmail()} adminPath={getAdminPath()} />;
}
