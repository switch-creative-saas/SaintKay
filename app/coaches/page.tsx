import { SportDirectory } from "@/components/sport-directory";
import { Suspense } from "react";
export default function CoachesPage() { return <Suspense fallback={<main className="shell py-16">Loading coaches...</main>}><SportDirectory role="coach" /></Suspense>; }
