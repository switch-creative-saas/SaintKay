export type Sport = { id: string; name: string; slug: string; hasClub: boolean; positionLabel: string };
export type Founder = { name: string; title: string; photoUrl: string; bio: string; credentials: string[] };
export type Nationality = { id: string; name: string; flagImageUrl?: string };
export type League = { id: string; name: string; logoImageUrl?: string };
export type Club = { id: string; name: string; logoImageUrl?: string; country: string; leagueId?: string };
export type Person = { id: string; role: "player" | "coach"; sportId: string; fullName: string; gender: "male" | "female"; nationalityId: string; dateOfBirth: string; position: string; record?: string; marketValue?: number; stats: { label: string; value: string }[]; photoUrl?: string; bannerUrl?: string; galleryPhotos?: string[]; bio?: string; contractOption?: string; currentClubId?: string; status: "active" | "former"; clubHistory: { clubId: string; startDate: string; endDate?: string }[]; accomplishments: { title: string; description?: string; year: number }[] };
export type Application = { id: string; fullName: string; email: string; phone: string; dateOfBirth: string; gender: "male" | "female"; position: string; nationality: string; currentClub?: string; highlightVideoUrl?: string; message?: string; status: "new" | "reviewed" | "shortlisted" | "rejected"; submittedAt: string };

const storageKey = "saint-kay-agency-data";
const schemaVersion = 6;
const seedFounder: Founder = {
  name: "Adeyemi Kayode",
  title: "Founder & Chief Executive Officer",
  photoUrl: "/images/founder.jpg",
  bio: "Adeyemi Kayode founded Saint Kay to bring professional standards to athlete representation — not just in football, but across every sport the agency now serves. His credentials aren't decorative: they're the infrastructure behind every contract, every move, and every career decision Saint Kay is involved in.\n\nHe is a certified member of the Professional Football Scouts Association and of Sports Management Worldwide, and holds FIFA Football Agent registration (FIFA ID: 14EI5RE) — the license that puts contract negotiation and player representation on a verified, regulated footing rather than an informal handshake.\n\nUnder his direction, Saint Kay develops, manages, and showcases footballers, basketballers, boxers, and coaches, with one standard applied across all of them: genuine preparation, not hype, and a long-term view of what a career actually needs.",
  credentials: ["Certified Member, Professional Football Scouts Association", "Certified Member, Sports Management Worldwide", "FIFA Football Agent — License ID 14EI5RE"],
};
let founder: Founder = { ...seedFounder, credentials: [...seedFounder.credentials] };
export const dataChangeEvent = "saint-kay-data";
const photos = ["/images/player-1.jpg", "/images/player-2.jpg", "/images/player-3.jpg", "/images/hero-players.png"];

const seedSports: Sport[] = [
  { id: "football", name: "Football", slug: "football", hasClub: true, positionLabel: "Position" },
  { id: "basketball", name: "Basketball", slug: "basketball", hasClub: true, positionLabel: "Position" },
  { id: "boxing", name: "Boxing", slug: "boxing", hasClub: false, positionLabel: "Weight Class" },
];
const seedNationalities: Nationality[] = ["Nigeria", "Ghana", "England", "Spain", "South Africa", "Ivory Coast", "Senegal", "Sierra Leone"].map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name }));
const seedLeagues: League[] = ["Nigeria Premier League", "Premier League", "La Liga", "Premier Soccer League", "Nigerian Basketball League", "Ghana Basketball League"].map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name }));
const seedClubs: Club[] = [
  { id: "c1", name: "Lagos City FC", country: "Nigeria", leagueId: "nigeria-premier-league" }, { id: "c2", name: "Rivers United", country: "Nigeria", leagueId: "nigeria-premier-league" }, { id: "c3", name: "North London Athletic", country: "England", leagueId: "premier-league" }, { id: "c4", name: "Valencia Norte", country: "Spain", leagueId: "la-liga" }, { id: "c5", name: "Cape Town Stars", country: "South Africa", leagueId: "premier-soccer-league" }, { id: "c6", name: "Lagos Lions BC", country: "Nigeria", leagueId: "nigerian-basketball-league" }, { id: "c7", name: "Accra Comets", country: "Ghana", leagueId: "ghana-basketball-league" },
];
const makePerson = (id: string, role: Person["role"], sportId: string, fullName: string, gender: Person["gender"], nationality: string, position: string, club: string | undefined, year: string, photo = 0, extras: Pick<Partial<Person>, "record" | "stats" | "bannerUrl" | "galleryPhotos" | "contractOption" | "clubHistory" | "accomplishments" | "marketValue"> = {}): Person => ({ id, role, sportId, fullName, gender, nationalityId: nationality.toLowerCase().replace(/[^a-z0-9]+/g, "-"), position, currentClubId: club, dateOfBirth: `${year}-06-15`, photoUrl: photos[photo % photos.length], bannerUrl: extras.bannerUrl, galleryPhotos: extras.galleryPhotos || [], contractOption: extras.contractOption, marketValue: extras.marketValue, status: "active", bio: `${fullName} is represented by Saint Kay for career planning, contract support and long-term development.`, clubHistory: extras.clubHistory || (club ? [{ clubId: club, startDate: "2023-07-01" }] : []), accomplishments: extras.accomplishments || [{ title: role === "coach" ? "National Cup winner" : "League finalist", year: 2024 }], record: extras.record, stats: extras.stats || [] });
const seedPeople: Person[] = [
  makePerson("p1", "player", "football", "Amara Okoye", "female", "Nigeria", "Right Winger", "c1", "2001", 0, { bannerUrl: "/images/hero.jpg", galleryPhotos: ["/images/player-1.jpg", "/images/hero.jpg"], contractOption: "Extension option through 2027", clubHistory: [{ clubId: "c3", startDate: "2021-07-01", endDate: "2023-06-30" }, { clubId: "c1", startDate: "2023-07-01", endDate: "2026-06-30" }], accomplishments: [{ title: "League finalist", year: 2024 }, { title: "Young player award", description: "Club award", year: 2023 }], stats: [{ label: "Appearances", value: "28" }, { label: "Goals", value: "11" }] }), makePerson("p2", "player", "football", "David Mensah", "male", "Ghana", "Central Midfielder", "c2", "1999", 1, { bannerUrl: "/images/player-2.jpg", clubHistory: [{ clubId: "c7", startDate: "2020-07-01", endDate: "2022-06-30" }, { clubId: "c2", startDate: "2022-07-01" }], accomplishments: [{ title: "League finalist", year: 2024 }, { title: "Midfielder of the season", year: 2023 }], stats: [{ label: "Appearances", value: "31" }, { label: "Assists", value: "9" }] }), makePerson("p3", "player", "football", "Zara Bello", "female", "Nigeria", "Centre Forward", "c3", "2002", 2, { stats: [{ label: "Goals", value: "16" }, { label: "Assists", value: "6" }] }), makePerson("p4", "player", "football", "Tunde Adebayo", "male", "Nigeria", "Left Back", "c1", "1998", 3), makePerson("p5", "player", "football", "Maya Kone", "female", "Ivory Coast", "Goalkeeper", "c5", "2000", 0), makePerson("p6", "player", "football", "Chidi Nwosu", "male", "Nigeria", "Centre Back", "c4", "1997", 1), makePerson("p7", "player", "football", "Lina Diallo", "female", "Senegal", "Attacking Midfielder", "c3", "2003", 2), makePerson("p8", "player", "football", "Kelvin Udo", "male", "Nigeria", "Striker", "c2", "2001", 3), makePerson("p9", "player", "football", "Esther Akpan", "female", "Nigeria", "Full Back", "c1", "2002", 0), makePerson("p10", "player", "football", "Samuel Eze", "male", "Nigeria", "Defensive Midfielder", "c5", "1999", 1),
  makePerson("b1", "player", "basketball", "Kelechi Obi", "male", "Nigeria", "Point Guard", "c6", "2000", 2, { bannerUrl: "/images/hero-players.png", clubHistory: [{ clubId: "c7", startDate: "2020-08-01", endDate: "2023-05-30" }, { clubId: "c6", startDate: "2023-07-01" }], accomplishments: [{ title: "League finalist", year: 2024 }, { title: "All-star selection", year: 2023 }], stats: [{ label: "Points per game", value: "18.4" }, { label: "Assists", value: "7.1" }] }), makePerson("b2", "player", "basketball", "Nia Mensima", "female", "Ghana", "Shooting Guard", "c7", "2001", 0, { stats: [{ label: "Points per game", value: "16.8" }, { label: "Three-point %", value: "39%" }] }), makePerson("b3", "player", "basketball", "Tari Briggs", "male", "Nigeria", "Power Forward", "c6", "1998", 1, { stats: [{ label: "Rebounds per game", value: "10.2" }, { label: "Blocks", value: "1.8" }] }), makePerson("b4", "player", "basketball", "Zainab Bello", "female", "Nigeria", "Centre", "c7", "1999", 2, { stats: [{ label: "Rebounds per game", value: "11.5" }, { label: "Field goal %", value: "58%" }] }),
  makePerson("x1", "player", "boxing", "Ifeanyi Okoro", "male", "Nigeria", "Welterweight", undefined, "1997", 3, { record: "14-1-0", stats: [{ label: "Knockouts", value: "9" }, { label: "Rounds boxed", value: "62" }] }), makePerson("x2", "player", "boxing", "Rashida Musa", "female", "Ghana", "Lightweight", undefined, "1999", 0, { record: "11-0-1", stats: [{ label: "Knockouts", value: "5" }, { label: "Title defences", value: "2" }] }), makePerson("x3", "player", "boxing", "Emeka Nworie", "male", "Nigeria", "Middleweight", undefined, "1995", 1, { record: "19-3-0", stats: [{ label: "Knockouts", value: "13" }, { label: "Win rate", value: "86%" }] }), makePerson("x4", "player", "boxing", "Sade Adekunle", "female", "Nigeria", "Featherweight", undefined, "2000", 2, { record: "9-1-0", stats: [{ label: "Knockouts", value: "4" }, { label: "Rounds boxed", value: "41" }] }),
  makePerson("t1", "coach", "football", "Coach Imani Cole", "female", "Nigeria", "Head Coach", "c1", "1982", 2), makePerson("t2", "coach", "football", "Victor Adeyemi", "male", "Nigeria", "Technical Director", "c2", "1978", 3), makePerson("t3", "coach", "football", "Aisha Kamara", "female", "Sierra Leone", "Goalkeeping Coach", "c5", "1986", 0), makePerson("t4", "coach", "basketball", "Miguel Santos", "male", "Spain", "Head Coach", "c6", "1975", 1, { stats: [{ label: "Win percentage", value: "68%" }] }),
];
let sports = [...seedSports]; let nationalities = [...seedNationalities]; let leagues = [...seedLeagues]; let people = [...seedPeople]; let clubs = [...seedClubs]; let applications: Application[] = [];
export type WriteResult<T> = { ok: true; value: T } | { ok: false; error: string };

function persist(): WriteResult<true> {
  if (typeof window === "undefined") return { ok: true, value: true };
  try {
    const value = JSON.stringify({ schemaVersion, sports, nationalities, leagues, people, clubs, applications, founder });
    window.localStorage.setItem(storageKey, value);
    window.dispatchEvent(new CustomEvent(dataChangeEvent));
    window.dispatchEvent(new StorageEvent("storage", { key: storageKey, newValue: value, storageArea: window.localStorage }));
    return { ok: true, value: true };
  } catch {
    return { ok: false, error: "Image too large or storage full — try a smaller image." };
  }
}

function hydrate() {
  if (typeof window === "undefined") return;
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw) as Record<string, unknown> & { schemaVersion?: number; people?: unknown[]; clubs?: unknown[]; nationalities?: Nationality[]; leagues?: League[]; sports?: Sport[]; applications?: Application[]; founder?: Partial<Founder> };
    founder = { ...seedFounder, ...saved.founder, credentials: [...(saved.founder?.credentials || seedFounder.credentials)] };
    const mergeById = <T extends { id: string }>(seed: T[], savedItems?: T[]) => [...(savedItems || []), ...seed.filter((item) => !(savedItems || []).some((savedItem) => savedItem.id === item.id))];
    sports = mergeById(seedSports, saved.sports);
    nationalities = mergeById(seedNationalities, saved.nationalities);
    leagues = mergeById(seedLeagues, saved.leagues);
    const legacyPeople = (saved.people || people) as Array<Partial<Person> & { nationality?: string }>;
    const names = Array.from(new Set(legacyPeople.map((item) => item.nationality).filter((name): name is string => Boolean(name))));
    names.forEach((name) => { if (!nationalities.some((item) => item.name === name)) nationalities.push({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name }); });
    people = legacyPeople.map((person) => {
      const seed = seedPeople.find((item) => item.id === person.id);
      const { nationality: legacyNationality, ...rest } = person;
      return {
        ...seed, ...rest,
        nationalityId: person.nationalityId || legacyNationality?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || seed?.nationalityId || "",
        sportId: person.sportId || "football", stats: person.stats || seed?.stats || [], galleryPhotos: person.galleryPhotos || seed?.galleryPhotos || [],
        clubHistory: person.clubHistory || seed?.clubHistory || [], accomplishments: person.accomplishments || seed?.accomplishments || [],
      } as Person;
    });
    people = mergeById(seedPeople, people);
    clubs = ((saved.clubs || clubs) as Array<Club & { logoUrl?: string; league?: string }>).map((club) => {
      const { logoUrl, league, ...rest } = club;
      return { ...seedClubs.find((seed) => seed.id === club.id), ...rest, logoImageUrl: club.logoImageUrl || logoUrl, leagueId: club.leagueId || league?.toLowerCase().replace(/[^a-z0-9]+/g, "-") };
    });
    clubs = mergeById(seedClubs, clubs);
    applications = saved.applications || applications;
    if (saved.schemaVersion !== schemaVersion) persist();
  } catch {
    try { window.localStorage.removeItem(storageKey); } catch { /* Keep the in-memory seed data if storage is unavailable. */ }
  }
}

function commit<T>(change: () => T): WriteResult<T> {
  const before = { sports, nationalities, leagues, people, clubs, applications, founder };
  const value = change(); const saved = persist();
  if (!saved.ok) { ({ sports, nationalities, leagues, people, clubs, applications, founder } = before); return saved; }
  return { ok: true, value };
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export function getFounder(): Founder { hydrate(); return { ...founder, credentials: [...founder.credentials] }; }
export function updateFounder(data: Partial<Founder>): WriteResult<Founder> {
  hydrate();
  return commit(() => {
    founder = { ...founder, ...data, credentials: [...(data.credentials ?? founder.credentials)] };
    return { ...founder, credentials: [...founder.credentials] };
  });
}
export function getSports() { hydrate(); return [...sports]; }
export function getNationalities() { hydrate(); return [...nationalities]; }
export function getLeagues() { hydrate(); return [...leagues]; }
export function getPeople(filters: Partial<Pick<Person, "role" | "gender" | "nationalityId" | "sportId">> & { clubId?: string } = {}) { hydrate(); return people.filter((person) => (!filters.role || person.role === filters.role) && (!filters.gender || person.gender === filters.gender) && (!filters.nationalityId || person.nationalityId === filters.nationalityId) && (!filters.sportId || person.sportId === filters.sportId) && (!filters.clubId || person.currentClubId === filters.clubId)); }
export function getPersonById(id: string) { hydrate(); return people.find((person) => person.id === id); }
export function getClubs() { hydrate(); return [...clubs]; }
export function getApplications() { hydrate(); return [...applications].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)); }

export function addSport(data: Omit<Sport, "id">) { hydrate(); const sport = { ...data, id: uid() }; return commit(() => { sports = [...sports, sport]; return sport; }); }
export function updateSport(id: string, data: Partial<Omit<Sport, "id">>) { hydrate(); const sport = sports.find((item) => item.id === id); return !sport ? { ok: false, error: "Sport not found." } : commit(() => { const next = { ...sport, ...data }; sports = sports.map((item) => item.id === id ? next : item); return next; }); }
export function deleteSport(id: string): WriteResult<true> { hydrate(); if (people.some((person) => person.sportId === id)) return { ok: false, error: "This sport still has people assigned to it." }; return commit(() => { sports = sports.filter((sport) => sport.id !== id); return true; }); }
export function addNationality(data: Omit<Nationality, "id">) { hydrate(); const item = { ...data, id: uid() }; return commit(() => { nationalities = [...nationalities, item]; return item; }); }
export function updateNationality(id: string, data: Partial<Omit<Nationality, "id">>) { hydrate(); const item = nationalities.find((nationality) => nationality.id === id); return !item ? { ok: false, error: "Nationality not found." } : commit(() => { const next = { ...item, ...data }; nationalities = nationalities.map((nationality) => nationality.id === id ? next : nationality); return next; }); }
export function deleteNationality(id: string): WriteResult<true> { hydrate(); if (people.some((person) => person.nationalityId === id)) return { ok: false, error: "This nationality is still assigned to a person." }; return commit(() => { nationalities = nationalities.filter((nationality) => nationality.id !== id); return true; }); }
export function addLeague(data: Omit<League, "id">) { hydrate(); const item = { ...data, id: uid() }; return commit(() => { leagues = [...leagues, item]; return item; }); }
export function updateLeague(id: string, data: Partial<Omit<League, "id">>) { hydrate(); const item = leagues.find((league) => league.id === id); return !item ? { ok: false, error: "League not found." } : commit(() => { const next = { ...item, ...data }; leagues = leagues.map((league) => league.id === id ? next : league); return next; }); }
export function deleteLeague(id: string): WriteResult<true> { hydrate(); if (clubs.some((club) => club.leagueId === id)) return { ok: false, error: "This league is still assigned to a club." }; return commit(() => { leagues = leagues.filter((league) => league.id !== id); return true; }); }
export function addPerson(data: Omit<Person, "id">) { hydrate(); const person = { ...data, id: uid() }; return commit(() => { people = [...people, person]; return person; }); }
export function updatePerson(id: string, data: Partial<Omit<Person, "id">>) { hydrate(); const person = people.find((item) => item.id === id); return !person ? { ok: false, error: "Person not found." } : commit(() => { const next = { ...person, ...data }; people = people.map((item) => item.id === id ? next : item); return next; }); }
export function deletePerson(id: string): WriteResult<true> { hydrate(); return commit(() => { people = people.filter((person) => person.id !== id); return true; }); }
export function addClub(data: Omit<Club, "id">) { hydrate(); const club = { ...data, id: uid() }; return commit(() => { clubs = [...clubs, club]; return club; }); }
export function updateClub(id: string, data: Partial<Omit<Club, "id">>) { hydrate(); const club = clubs.find((item) => item.id === id); return !club ? { ok: false, error: "Club not found." } : commit(() => { const next = { ...club, ...data }; clubs = clubs.map((item) => item.id === id ? next : item); return next; }); }
export function deleteClub(id: string): WriteResult<true> { hydrate(); if (people.some((person) => person.currentClubId === id || person.clubHistory.some((item) => item.clubId === id))) return { ok: false, error: "This club is still referenced by a person." }; return commit(() => { clubs = clubs.filter((club) => club.id !== id); return true; }); }
export function submitApplication(data: Omit<Application, "id" | "status" | "submittedAt">) { hydrate(); const application = { ...data, id: uid(), status: "new" as const, submittedAt: new Date().toISOString() }; return commit(() => { applications = [...applications, application]; return application; }); }
export function updateApplicationStatus(id: string, status: Application["status"]): WriteResult<Application> { hydrate(); const application = applications.find((item) => item.id === id); return !application ? { ok: false, error: "Application not found." } : commit(() => { const next = { ...application, status }; applications = applications.map((item) => item.id === id ? next : item); return next; }); }
