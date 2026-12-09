"use client";

import { useEffect, useState } from "react";
import { Club, Nationality, Person, Sport } from "@/lib/data";

export type Filters = { name: string; sport: string; nationality: string; club: string; country: string; minAge: string; maxAge: string };
export const getAge = (date: string) => { const birth = new Date(date); const today = new Date(); return today.getFullYear() - birth.getFullYear() - Number(today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())); };

export function AdvancedSearch({ people, sports, clubs, nationalities, initial, onChange }: { people: Person[]; sports: Sport[]; clubs: Club[]; nationalities: Nationality[]; initial: Filters; onChange: (filters: Filters) => void }) {
  const [filters, setFilters] = useState(initial); const [typedName, setTypedName] = useState(initial.name);
  useEffect(() => { setFilters(initial); setTypedName(initial.name); }, [initial.name, initial.sport, initial.nationality, initial.club, initial.country, initial.minAge, initial.maxAge]);
  useEffect(() => { const timer = window.setTimeout(() => { if (typedName !== filters.name) update("name", typedName); }, 220); return () => window.clearTimeout(timer); }, [typedName]);
  const update = (key: keyof Filters, value: string) => { const next = { ...filters, [key]: value }; if (key === "sport") { const sport = sports.find((item) => (item.id === value || item.slug === value)); if (sport && !sport.hasClub) { next.club = ""; next.country = ""; } } setFilters(next); onChange(next); };
  const selectedSport = sports.find((sport) => (sport.id === filters.sport || sport.slug === filters.sport));
  const availableNationalities = nationalities.filter((nationality) => people.some((person) => person.nationalityId === nationality.id));
  const countries = Array.from(new Set(clubs.map((club) => club.country))).sort();
  const clear = () => { const blank = { name: "", sport: "", nationality: "", club: "", country: "", minAge: "", maxAge: "" }; setTypedName(""); setFilters(blank); onChange(blank); };
  return <div className="grid gap-3 border border-line bg-mist p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
    <input className="field" placeholder="Search name" value={typedName} onChange={(event) => setTypedName(event.target.value)} />
    <select className="field" value={selectedSport?.slug || filters.sport} onChange={(event) => update("sport", event.target.value)}><option value="">All sports</option>{sports.map((sport) => <option value={sport.slug} key={sport.id}>{sport.name}</option>)}</select>
    <select className="field" value={filters.nationality} onChange={(event) => update("nationality", event.target.value)}><option value="">All nationalities</option>{availableNationalities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
    {selectedSport?.hasClub !== false && <select className="field" value={filters.club} onChange={(event) => update("club", event.target.value)}><option value="">All clubs</option>{clubs.map((club) => <option key={club.id} value={club.id}>{club.name}</option>)}</select>}
    <select className="field" value={filters.country} onChange={(event) => update("country", event.target.value)}><option value="">All countries</option>{countries.map((item) => <option key={item}>{item}</option>)}</select>
    <div className="flex gap-2"><input className="field min-w-0" type="number" placeholder="Min age" value={filters.minAge} onChange={(event) => update("minAge", event.target.value)} /><input className="field min-w-0" type="number" placeholder="Max age" value={filters.maxAge} onChange={(event) => update("maxAge", event.target.value)} /></div>
    <button className="border border-agency px-4 text-sm font-bold text-agency" onClick={clear}>Clear filters</button>
  </div>;
}
