import type { Metadata } from "next";
import { Roboto, Saira_Condensed } from "next/font/google";
import "./globals.css";

const saira = Saira_Condensed({ subsets: ["latin"], variable: "--font-saira", weight: ["400", "500", "600", "700"] });
const roboto = Roboto({ subsets: ["latin"], variable: "--font-roboto", weight: ["400", "500", "700"] });

export const metadata: Metadata = { title: "Saint Kay | Sport Management", description: "A sport management agency representing ambitious athletes and coaches.", icons: { icon: { url: "/images/favicon-32.png", sizes: "32x32", type: "image/png" }, apple: "/images/apple-touch-icon.png" } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${saira.variable} ${roboto.variable} font-body text-ink`}>{children}</body></html>;
}
