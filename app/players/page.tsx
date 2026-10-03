import { SportDirectory } from "@/components/sport-directory";
import { Suspense } from "react";
export default function PlayersPage() { return <Suspense fallback={<main className="shell py-16">Loading players...</main>}><SportDirectory role="player" /></Suspense>; }
