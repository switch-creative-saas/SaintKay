import { MetadataRoute } from "next";
import { getAdminPath } from "@/lib/admin-path";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: getAdminPath() } };
}
