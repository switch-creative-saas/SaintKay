import { PageFrame } from "@/components/agency";
import { FounderSection } from "@/components/founder-section";
import { getFounder } from "@/lib/data";

export const metadata = { title: "The Founder | Saint Kay" };

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  return <PageFrame><main>
    <FounderSection initialFounder={await getFounder()} />
    <section className="bg-mist"><div className="shell grid gap-10 py-16 md:grid-cols-2">
      <div><p className="eyebrow">Our approach</p><h2 className="section-title mt-3">More than a move.</h2></div>
      <div className="space-y-6 text-lg leading-8 text-muted"><p>Saint Kay is a sport management agency for people who want careers with direction. We represent athletes and coaches across sport, with practical support at every turn.</p><p>Our team combines close personal attention with the discipline to plan for the long term. The result is representation that feels human and performs when it counts.</p></div>
    </div></section>
  </main></PageFrame>;
}
