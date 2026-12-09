"use client";
import { PersonCard } from "./agency";
import { getPeople, getClubs, getNationalities, getSports, publicTables, Person, Club, Nationality, Sport } from "@/lib/data";
import { useLiveData } from "@/lib/use-live-data";
export function FeaturedRoster() {
  const { value: [people, clubs, nationalities, sports], error } = useLiveData(
    () => Promise.all([getPeople({ role: "player" }), getClubs(), getNationalities(), getSports()]),
    [[], [], [], []] as [Person[], Club[], Nationality[], Sport[]], publicTables);
  return <>{error && <p role="alert" className="mt-6 text-red-700">{error}</p>}<div className="mt-9 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{people.slice(0, 4).map(person => <PersonCard key={person.id} person={person} clubs={clubs} nationalities={nationalities} sports={sports} />)}</div></>;
}
