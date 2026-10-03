"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageFrame } from "@/components/agency";
import { Club, Nationality, Person, Sport, dataChangeEvent, getClubs, getNationalities, getPersonById, getSports } from "@/lib/data";

type ProfileProps = {
  id: string;
  role: "player" | "coach";
};

function getAge(dateOfBirth: string) {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const hasNotHadBirthday =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());

  if (hasNotHadBirthday) age -= 1;
  return age;
}

export function EditorialProfile({ id, role }: ProfileProps) {
  const [person, setPerson] = useState<Person | undefined>(() => getPersonById(id));
  const [clubs, setClubs] = useState<Club[]>(() => getClubs());
  const [sports, setSports] = useState<Sport[]>(() => getSports());
  const [nationalities, setNationalities] = useState<Nationality[]>(() => getNationalities());

  useEffect(() => {
    setPerson(getPersonById(id));
    setClubs(getClubs());
    setSports(getSports());
    setNationalities(getNationalities());
  }, [id]);

  useEffect(() => {
    const reload = () => { setPerson(getPersonById(id)); setClubs(getClubs()); setSports(getSports()); setNationalities(getNationalities()); };
    window.addEventListener(dataChangeEvent, reload);
    window.addEventListener("storage", reload);
    return () => { window.removeEventListener(dataChangeEvent, reload); window.removeEventListener("storage", reload); };
  }, [id]);

  if (!person || person.role !== role) {
    return (
      <PageFrame>
        <main className="shell py-24">
          <h1 className="section-title">Profile unavailable</h1>
          <Link className="button-primary mt-6" href={`/${role}s`}>
            Back to roster
          </Link>
        </main>
      </PageFrame>
    );
  }

  const clubName = (clubId?: string) =>
    clubs.find((club) => club.id === clubId)?.name || "Independent";
  const roleLabel = role === "player" ? "Player" : "Coach";
  const sport = sports.find((item) => item.id === person.sportId);
  const nationality = nationalities.find((item) => item.id === person.nationalityId);
  const history = person.clubHistory.map((entry) => clubName(entry.clubId)).join(" · ") || "-";
  const birthday = new Date(person.dateOfBirth).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <PageFrame>
      <main className="bg-[#090b10] text-white">
        <section className="relative isolate min-h-[590px] overflow-hidden border-b border-white/15 md:min-h-[650px]">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: `url(${person.photoUrl || "/images/hero-players.png"})` }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,11,16,0.92)_0%,rgba(9,11,16,0.66)_44%,rgba(9,11,16,0.12)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#090b10] via-[#090b10]/65 to-transparent" />

          <div className="shell relative flex min-h-[590px] items-end pb-16 md:min-h-[650px] md:pb-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">
                Saint Kay / {roleLabel} profile
              </p>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-white/65">
                {sport?.name || "Sport"} <span className="px-2 text-white/40">/</span> {person.position}
              </p>
              <h1 className="mt-3 max-w-4xl font-display text-6xl font-semibold uppercase leading-[0.82] sm:text-8xl md:text-9xl">
                {person.fullName}
              </h1>
            </div>
          </div>
        </section>

        <section className="shell grid gap-8 py-14 md:grid-cols-[minmax(240px,0.72fr)_minmax(0,1.28fr)] md:py-20">
          <div className="aspect-[4/5] max-w-md overflow-hidden bg-white/10">
            <img
              className="h-full w-full object-cover object-top"
              src={person.photoUrl || "/images/hero-players.png"}
              alt={person.fullName}
            />
          </div>

          <div className="border border-white/20">
            <dl className="divide-y divide-white/15">
              <ProfileRow label="Nationality" value={nationality?.name || "—"} />
              {sport?.hasClub && <><ProfileRow label={role === "player" ? "Current club" : "Current team"} value={clubName(person.currentClubId)} /><ProfileRow label="Career history" value={history} /></>}
              {!sport?.hasClub && person.record && <ProfileRow label="Record" value={person.record} />}
              <ProfileRow label="Date of birth" value={`${birthday} (${getAge(person.dateOfBirth)})`} />
              <ProfileRow label={role === "player" ? "Position" : "Role"} value={person.position} />
            </dl>
          </div>
        </section>

        {person.stats.length > 0 && <section className="shell border-t border-white/15 py-14 md:py-20"><p className="text-xs font-bold uppercase tracking-[0.14em] text-white/55">Performance stats</p><div className="mt-7 grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-4">{person.stats.map((stat) => <div className="bg-[#090b10] p-6" key={`${stat.label}-${stat.value}`}><p className="text-xs font-bold uppercase tracking-[0.12em] text-white/50">{stat.label}</p><p className="mt-3 font-display text-4xl font-semibold text-white">{stat.value}</p></div>)}</div></section>}

        <section className="grid border-t border-white/15 lg:grid-cols-2">
          <div className="bg-[#191c24] px-6 py-16 sm:px-12 lg:px-20 lg:py-24">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/55">
              {role === "player" ? "Player profile" : "About coach"}
            </p>
            <h2 className="mt-5 font-display text-5xl font-semibold uppercase leading-[0.86] sm:text-7xl">
              {role === "player" ? "Built for the next level." : "Leadership with a clear point of view."}
            </h2>
            <p className="mt-10 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              {person.bio}
            </p>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/55">
              Saint Kay supports {person.fullName} with informed planning, trusted relationships and the detail required for every important career decision.
            </p>
          </div>
          <div className="min-h-[380px] overflow-hidden bg-white/5 lg:min-h-full">
            <img
              className="h-full w-full object-cover"
              src={person.photoUrl || "/images/hero-players.png"}
              alt=""
            />
          </div>
        </section>

        <section className="shell py-16 md:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/55">Career markers</p>
          <div className="mt-8 grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
            {person.accomplishments.map((item) => (
              <div key={`${item.title}-${item.year}`} className="bg-[#090b10] p-7">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/45">{item.year}</p>
                <h3 className="mt-3 font-display text-3xl font-semibold uppercase leading-none">{item.title}</h3>
                {item.description && <p className="mt-3 text-sm leading-6 text-white/60">{item.description}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>
    </PageFrame>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 px-6 py-5 sm:grid-cols-[0.9fr_1.1fr] sm:gap-6 sm:px-10">
      <dt className="font-display text-lg font-semibold uppercase text-white">{label}</dt>
      <dd className="text-sm leading-6 text-white/65 sm:text-base">{value}</dd>
    </div>
  );
}
