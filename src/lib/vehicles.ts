import { RANKS, type RankKey } from "./roster";

/**
 * Vehicle regulations (updated Nov 28, 2026). Edit here — the Department Information page updates automatically.
 *
 * Each vehicle lists the FHP liveries available for it, exactly as named in the ER:LC livery menu.
 * Who may use a livery depends on its kind (see LIVERY_KINDS). Standard liveries use the vehicle's minRank.
 */

export type LiveryKind = "standard" | "ghost" | "k9" | "ciu" | "ciuK9" | "ciuGhost" | "cve" | "srt" | "adu" | "aduCommand" | "recruitment";

export const LIVERY_KINDS: Record<LiveryKind, { label: string; who: string; description: string }> = {
  standard: {
    label: "Marked",
    who: "See vehicle",
    description: "The standard FHP patrol livery. Anyone at or above the vehicle's listed rank may use it.",
  },
  ghost: {
    label: "Ghosted",
    who: "Lieutenant & above",
    description: "Low-visibility ghost livery. Lieutenants and above only.",
  },
  k9: {
    label: "K-9",
    who: "Canine Unit only",
    description: "K-9 livery. Only Canine Unit handlers, while working as a K-9 unit.",
  },
  ciu: {
    label: "CIU",
    who: "Criminal Interdiction Unit only",
    description: "Criminal Interdiction Unit livery. Only CIU members, while working interdiction.",
  },
  ciuK9: {
    label: "CIU K-9",
    who: "CIU K-9 teams only",
    description: "CIU K-9 livery. Only members of both the Criminal Interdiction Unit and the Canine Unit.",
  },
  ciuGhost: {
    label: "CIU Ghost",
    who: "Criminal Interdiction Unit only",
    description: "Ghosted CIU livery. Only CIU members, while working interdiction.",
  },
  cve: {
    label: "CVE",
    who: "Commercial Vehicle Enforcement only",
    description: "Commercial Vehicle Enforcement livery. Only troopers assigned to CVE.",
  },
  srt: {
    label: "SRT",
    who: "Special Response Team only",
    description: "Special Response Team equipment. Only SRT members, on an authorized SRT call-out.",
  },
  adu: {
    label: "ADU",
    who: "Aggressive Driving Unit only",
    description: "Aggressive Driving Unit vehicles. Only ADU members, while working aggressive driving enforcement. Run slick top.",
  },
  aduCommand: {
    label: "ADU Undercover",
    who: "315 & 406 only",
    description: "Undercover ADU vehicles. Only the ADU Lieutenant (315) and ADU Sergeant (406). Run slick top.",
  },
  recruitment: {
    label: "Recruitment",
    who: "Recruitment events only",
    description: "Display vehicle for recruitment events. Never used on patrol.",
  },
};

export type Livery = { name: string; kind: LiveryKind };

export type FleetVehicle = {
  key: string;
  /** Name as it appears in the ER:LC vehicle spawn menu. */
  erlc: string;
  year: string;
  /** Real-world equivalent, when known. */
  real?: string;
  category: "Patrol Cars" | "Patrol SUVs" | "Trucks & Vans" | "Aggressive Driving Unit" | "Specialty";
  /** Extra guidance shown on the card. */
  note?: string;
  /** Usually run without a roof lightbar. */
  slicktop?: boolean;
  /** Lowest rank allowed to use the vehicle's standard (marked) livery. */
  minRank: RankKey;
  liveries: Livery[];
};

const std = (name = "FHP"): Livery => ({ name, kind: "standard" });

export const FLEET: FleetVehicle[] = [
  // Patrol cars
  { key: "prancer-2011", erlc: "Bullhorn Prancer Pursuit", year: "2011", real: "Dodge Charger Pursuit", category: "Patrol Cars", minRank: "prob", liveries: [std()] },
  { key: "prancer-2015", erlc: "Bullhorn Prancer Pursuit", year: "2015", real: "Dodge Charger Pursuit", category: "Patrol Cars", minRank: "prob", liveries: [std()] },

  {
    key: "eques",
    erlc: "Falcon Prime Eques Interceptor",
    year: "2003",
    real: "Ford Crown Victoria Police Interceptor",
    category: "Patrol Cars",
    minRank: "prob",
    liveries: [std()],
  },

  // Patrol SUVs
  { key: "fiu-2013", erlc: "Falcon Interceptor Utility", year: "2013", real: "Ford Police Interceptor Utility", category: "Patrol SUVs", minRank: "prob", liveries: [std()] },
  {
    key: "fiu-2019",
    erlc: "Falcon Interceptor Utility",
    year: "2019",
    real: "Ford Police Interceptor Utility",
    category: "Patrol SUVs",
    minRank: "prob",
    liveries: [std("Florida Highway Patrol"), { name: "FHP | Ghosted", kind: "ghost" }],
  },
  {
    key: "fiu-2024",
    erlc: "Falcon Interceptor Utility",
    year: "2024",
    real: "Ford Police Interceptor Utility",
    category: "Patrol SUVs",
    minRank: "prob",
    liveries: [std(), { name: "FHP | K9", kind: "k9" }],
  },
  {
    key: "camion-2018",
    erlc: "Chevlon Camion PPV",
    year: "2018",
    real: "Chevrolet Tahoe PPV",
    category: "Patrol SUVs",
    minRank: "cpl",
    liveries: [std(), { name: "FHP | CIU", kind: "ciu" }],
  },
  {
    key: "camion-2021",
    erlc: "Chevlon Camion PPV",
    year: "2021",
    real: "Chevrolet Tahoe PPV",
    category: "Patrol SUVs",
    minRank: "cpl",
    liveries: [std(), { name: "FHP | CVE", kind: "cve" }, { name: "FHP | Ghosted", kind: "ghost" }, { name: "FHP | K9", kind: "k9" }],
  },
  {
    key: "pueblo",
    erlc: "Bullhorn Pueblo Pursuit",
    year: "2022",
    real: "Dodge Durango Pursuit",
    category: "Patrol SUVs",
    minRank: "sgt",
    liveries: [
      std(),
      { name: "FHP CIU", kind: "ciu" },
      { name: "FHP CIU K9", kind: "ciuK9" },
      { name: "FHP CIU Ghost", kind: "ciuGhost" },
    ],
  },

  // Trucks & vans
  { key: "advance-350", erlc: "Falcon Advance 350", year: "2020", real: "Ford F-350 Super Duty", category: "Trucks & Vans", minRank: "prob", liveries: [std()] },
  {
    key: "advance-xet",
    erlc: "Falcon Advance XET",
    year: "2022",
    real: "Ford F-150",
    category: "Trucks & Vans",
    minRank: "prob",
    liveries: [std(), { name: "FHP | CVE", kind: "cve" }, { name: "FHP | K9", kind: "k9" }],
  },
  {
    key: "runner",
    erlc: "Stuttgart Runner Prisoner Transport",
    year: "2020",
    real: "Mercedes-Benz Sprinter",
    category: "Trucks & Vans",
    minRank: "prob",
    liveries: [std()],
  },

  // Aggressive Driving Unit — all primarily run slick top
  {
    key: "stallion",
    erlc: "Falcon Stallion 350",
    year: "2015",
    real: "Ford Mustang Shelby GT350",
    category: "Aggressive Driving Unit",
    minRank: "prob",
    slicktop: true,
    note: "The undercover Mustang. Restricted to the ADU Lieutenant (315) and ADU Sergeant (406).",
    liveries: [{ name: "Florida Highway Patrol", kind: "aduCommand" }],
  },
  {
    key: "prancer-widebody",
    erlc: "Bullhorn Prancer Fury Widebody Pursuit",
    year: "2020",
    real: "Dodge Charger SRT Hellcat Widebody",
    category: "Aggressive Driving Unit",
    minRank: "prob",
    slicktop: true,
    note: "ADU's primary vehicle. It should be ghosted, but the game has no ghosted livery for it — use the FHP livery, slick top.",
    liveries: [{ name: "FHP", kind: "adu" }],
  },
  {
    key: "determinator",
    erlc: "Bullhorn Determinator SFP Fury",
    year: "2022",
    real: "Dodge Challenger SRT Hellcat",
    category: "Aggressive Driving Unit",
    minRank: "prob",
    slicktop: true,
    note: "Optional — not commonly used. Standard FHP livery, slick top.",
    liveries: [{ name: "FHP", kind: "adu" }],
  },

  // Specialty
  { key: "corbeta", erlc: "Chevlon Corbeta RZR", year: "2012", real: "Chevrolet Corvette ZR1", category: "Specialty", minRank: "prob", liveries: [{ name: "FHP RECRUITMENT ONLY", kind: "recruitment" }] },
  { key: "mobile-command", erlc: "Mobile Command", year: "2005", category: "Specialty", minRank: "prob", liveries: [{ name: "FHP | SRT", kind: "srt" }] },
  { key: "swat-truck", erlc: "SWAT Armored Truck", year: "2011", category: "Specialty", minRank: "prob", liveries: [{ name: "FHP | SRT", kind: "srt" }] },
];

export const CATEGORIES = ["Patrol Cars", "Patrol SUVs", "Trucks & Vans", "Aggressive Driving Unit", "Specialty"] as const;

/** Callsign seats (see roster.ts) allowed the undercover ADU vehicles: ADU Lieutenant 315, ADU Sergeant 406. */
export const ADU_COMMAND_SEATS = [15, 21];

const ORDER = RANKS.map((r) => r.key) as RankKey[];

/** True if `rank` is at or above `min`. */
export function authorized(rank: RankKey | null, min: RankKey) {
  if (!rank) return false;
  return ORDER.indexOf(rank) <= ORDER.indexOf(min);
}

export const rankLabel = (k: RankKey) => RANKS.find((r) => r.key === k)!.label;

/** "Corporal & above", or "All troopers" when the minimum is the lowest rank. */
export function minRankText(min: RankKey) {
  return min === ORDER[ORDER.length - 1] ? "All troopers" : `${rankLabel(min)} & above`;
}

/** Who may use one livery on one vehicle. */
export function whoMayUse(v: FleetVehicle, l: Livery) {
  return l.kind === "standard" ? minRankText(v.minRank) : LIVERY_KINDS[l.kind].who;
}

/**
 * Whether the viewer is authorized for a livery from their rank and callsign seat. Division liveries also need
 * the division, which the site can't check, so they come back as "division".
 */
export function rankAuthorizes(rank: RankKey | null, v: FleetVehicle, l: Livery, seat: number | null = null): "yes" | "no" | "division" {
  if (l.kind === "standard") return authorized(rank, v.minRank) ? "yes" : "no";
  if (l.kind === "ghost") return authorized(rank, "lieutenant") ? "yes" : "no";
  if (l.kind === "aduCommand") return seat !== null && ADU_COMMAND_SEATS.includes(seat) ? "yes" : "no";
  return "division";
}
