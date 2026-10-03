"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { dataChangeEvent, Founder, getFounder } from "@/lib/data";

export function FounderSection({ initialFounder }: { initialFounder: Founder }) {
  const [founder, setFounder] = useState(initialFounder);
  useEffect(() => {
    const refresh = () => setFounder(getFounder());
    refresh();
    window.addEventListener(dataChangeEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(dataChangeEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return <section className="shell grid items-start gap-10 py-12 md:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-20" aria-labelledby="founder-heading">
    <figure className="min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist">
        {founder.photoUrl ? <Image src={founder.photoUrl} alt={founder.name} fill priority sizes="(max-width: 767px) 100vw, (max-width: 1280px) 42vw, 520px" className="object-contain" /> : <div className="grid h-full place-items-center text-5xl font-bold text-agency" aria-label={founder.name}>{founder.name.charAt(0)}</div>}
      </div>
      <figcaption className="border-b border-line py-5"><p className="text-xl font-bold text-agency">{founder.name}</p><p className="mt-1 text-sm text-muted">{founder.title}</p></figcaption>
    </figure>
    <div className="min-w-0">
      <p className="eyebrow">The founder</p>
      <h1 id="founder-heading" className="mt-4 font-display text-4xl font-semibold uppercase leading-tight text-agency lg:text-5xl">Certified. Connected. Committed to the work.</h1>
      <div className="mt-6 space-y-5 text-base leading-7 text-muted">{founder.bio.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p className="whitespace-pre-line break-words" key={index}>{paragraph}</p>)}</div>
      {founder.credentials.length > 0 && <div className="mt-8 border-t border-line pt-6"><h2 className="text-lg font-bold text-agency">Credentials</h2><ul className="mt-4 space-y-3">{founder.credentials.map((credential, index) => <li key={index} className="flex items-start gap-3 text-sm leading-6 text-ink"><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-agency text-white">&#10003;</span><span className="break-words">{credential}</span></li>)}</ul></div>}
    </div>
  </section>;
}
