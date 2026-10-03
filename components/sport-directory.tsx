"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdvancedSearch, Filters, getAge } from "@/components/advanced-search";
import { PageFrame } from "@/components/agency";
import { PersonListView } from "@/components/person-list-view";
import { Club, League, Nationality, Person, Sport, dataChangeEvent, getClubs, getLeagues, getNationalities, getPeople, getSports } from "@/lib/data";

const blank: Filters = { name: "", sport: "", nationality: "", club: "", country: "", minAge: "", maxAge: "" };
export function SportDirectory({ role }: { role: "player" | "coach" }) {
  const query = useSearchParams(); const router = useRouter(); const path = usePathname(); const [people, setPeople] = useState<Person[]>(() => getPeople({ role })); const [sports, setSports] = useState<Sport[]>(() => getSports()); const [clubs, setClubs] = useState<Club[]>(() => getClubs()); const [nationalities, setNationalities] = useState<Nationality[]>(() => getNationalities()); const [leagues, setLeagues] = useState<League[]>(() => getLeagues());
  const filters: Filters = { name: query.get("name") || "", sport: query.get("sport") || "", nationality: query.get("nationality") || "", club: query.get("club") || "", country: query.get("country") || "", minAge: query.get("minAge") || "", maxAge: query.get("maxAge") || "" };
  const reload = () => { setPeople(getPeople({ role })); setSports(getSports()); setClubs(getClubs()); setNationalities(getNationalities()); setLeagues(getLeagues()); };
  useEffect(() => { reload(); window.addEventListener(dataChangeEvent, reload); window.addEventListener("storage", reload); return () => { window.removeEventListener(dataChangeEvent, reload); window.removeEventListener("storage", reload); }; }, [role]);
  const update = (next: Filters) => { const params = new URLSearchParams(); Object.entries(next).forEach(([key, value]) => { if (value) params.set(key, value); }); router.replace(`${path}${params.size ? `?${params}` : ""}`); };
  const filtered = useMemo(() => people.filter((person) => { const age = getAge(person.dateOfBirth); const currentClub = clubs.find((club) => club.id === person.currentClubId); return (!filters.name || person.fullName.toLowerCase().includes(filters.name.toLowerCase())) && (!filters.sport || person.sportId === filters.sport) && (!filters.nationality || person.nationalityId === filters.nationality) && (!filters.club || person.currentClubId === filters.club) && (!filters.country || currentClub?.country === filters.country) && (!filters.minAge || age >= Number(filters.minAge)) && (!filters.maxAge || age <= Number(filters.maxAge)); }), [people, clubs, filters]);
  const label = role === "player" ? "Players" : "Coaches";
  return <PageFrame><main><section className="border-b border-line bg-mist py-16"><div className="shell"><p className="eyebrow">Our roster</p><h1 className="section-title mt-3">{label}</h1></div></section><section className="shell py-10"><AdvancedSearch people={people} sports={sports} clubs={clubs} nationalities={nationalities} initial={filters || blank} onChange={update}/><p className="mt-7 text-sm text-muted">{filtered.length} {label.toLowerCase()} found</p><PersonListView people={filtered} sports={sports} clubs={clubs} nationalities={nationalities} leagues={leagues}/></section></main></PageFrame>;
}
