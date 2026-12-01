import { Suspense } from "react";
import type { Metadata } from "next";
import { Car, Check, Lock, ShieldCheck, Info, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/SiteChrome";
import { site } from "@/lib/site";
import { guard } from "@/app/portal/guard";
import { env } from "@/lib/env";
import { rankForRoles, type RankKey } from "@/lib/roster";
import { queryOne } from "@/lib/db";
import { CATEGORIES, FLEET, LIVERY_KINDS, authorized, minRankText, rankAuthorizes, rankLabel, whoMayUse, type LiveryKind } from "@/lib/vehicles";
import { SOP, SOP_META, type SopSubsection } from "@/lib/sop";

export const metadata: Metadata = { title: "Department Information", robots: { index: false, follow: false } };

const SECTIONS = [
  { id: "vehicles", label: "Vehicle Regulations", icon: Car, children: [] as { id: string; label: string }[] },
  {
    id: "sop",
    label: "Standard Operating Procedure",
    icon: BookOpen,
    children: SOP.map((s) => ({ id: s.id, label: `${s.numeral}. ${s.title}` })),
  },
];

export default function DepartmentPage() {
  return (
    <>
      <PageHeader eyebrow="Department Personnel Only" title="Department Information" image={site.images.headers.department}>
        Internal reference for sworn members of the Florida Highway Patrol. Do not share outside the department.
      </PageHeader>
      <section className="py-14">
        <div className="container-x">
          <Suspense fallback={<div className="card h-96 animate-pulse bg-panel" />}>
            <Content />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function Content() {
  const g = await guard("portal", "/department");
  if (!g.viewer) return g.denied;
  const viewer = g.viewer;
  // Local preview login has no Discord roles: DEV_RANK=cpl etc. shows the page as that rank.
  const rank = viewer.dev && env.devLogin ? ((process.env.DEV_RANK as RankKey | undefined) ?? null) : await rankForRoles(viewer.roles);
  const seat = await queryOne<{ callsign: number }>(`SELECT callsign FROM roster_callsigns WHERE user_id=$1`, [viewer.uid])
    .then((r) => (r ? Number(r.callsign) : null))
    .catch(() => null);

  return (
    <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
      <aside className="lg:sticky lg:top-48 lg:self-start">
        <div className="eyebrow !text-muted-foreground mb-3">Sections</div>
        <ul className="space-y-1">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="flex items-center gap-2 border-l-[3px] border-gold bg-panel px-3 py-2.5 font-display text-sm uppercase tracking-wide text-navy-ink"
              >
                <s.icon size={16} className="shrink-0 text-navy" /> {s.label}
              </a>
              {s.children.length > 0 && (
                <ul className="mb-1 ml-[3px] border-l border-border py-1">
                  {s.children.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className="block px-4 py-1.5 text-sm text-muted-foreground hover:text-navy-ink">
                        {c.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex gap-2 text-xs text-muted-foreground">
          <Lock size={14} className="mt-0.5 shrink-0" />
          Visible only to logged-in department personnel.
        </div>
      </aside>

      <div className="min-w-0 space-y-12">
        <VehicleRegulations rank={rank} name={viewer.displayName} seat={seat} />
        <StandardOperatingProcedure />
      </div>
    </div>
  );
}

function Status({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 font-display text-xs uppercase tracking-wider text-success">
      <Check size={14} strokeWidth={3} /> Authorized
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 font-display text-xs uppercase tracking-wider text-muted-foreground">
      <Lock size={13} /> Not authorized
    </span>
  );
}

const KIND_STYLE: Record<LiveryKind, string> = {
  standard: "border-navy/30 bg-navy/10 text-navy",
  ghost: "border-[oklch(40%_0.02_260)]/40 bg-[oklch(30%_0.02_260)] text-white",
  k9: "border-[oklch(55%_0.12_300)]/40 bg-[oklch(93%_0.04_300)] text-[oklch(40%_0.13_300)]",
  ciu: "border-[oklch(55%_0.13_27)]/40 bg-[oklch(94%_0.04_27)] text-[oklch(45%_0.17_27)]",
  ciuK9: "border-[oklch(55%_0.13_27)]/40 bg-[oklch(94%_0.04_27)] text-[oklch(45%_0.17_27)]",
  ciuGhost: "border-[oklch(55%_0.13_27)]/40 bg-[oklch(30%_0.02_260)] text-white",
  cve: "border-gold/60 bg-gold/25 text-[oklch(40%_0.1_70)]",
  srt: "border-[oklch(40%_0.05_150)]/40 bg-[oklch(92%_0.05_150)] text-[oklch(35%_0.1_150)]",
  adu: "border-[oklch(50%_0.12_250)]/40 bg-[oklch(93%_0.04_250)] text-[oklch(38%_0.13_250)]",
  aduCommand: "border-[oklch(50%_0.12_250)]/40 bg-[oklch(30%_0.04_250)] text-white",
  recruitment: "border-border bg-muted text-muted-foreground",
};

function VehicleRegulations({ rank, name, seat }: { rank: RankKey | null; name: string; seat: number | null }) {
  const marked = FLEET.filter((v) => v.liveries.some((l) => l.kind === "standard"));
  const standardOk = marked.filter((v) => authorized(rank, v.minRank)).length;
  const ghostOk = authorized(rank, "lieutenant");

  return (
    <section id="vehicles" className="scroll-mt-48 space-y-10">
      <header>
        <div className="eyebrow mb-1">Section 1</div>
        <h2 className="text-4xl font-semibold uppercase text-navy-ink">Vehicle Regulations</h2>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          Spawn only the vehicles and liveries listed here. Every vehicle and livery name is exactly as it appears in
          the ER:LC menus. Liveries belonging to other agencies are never to be used.
        </p>
      </header>

      {/* Your authorization */}
      <div className="card card-gold p-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <ShieldCheck className="text-navy" size={30} />
          <div className="flex-1">
            <div className="text-sm text-muted-foreground">Your authorization</div>
            <div className="font-display text-xl uppercase text-navy-ink">
              {name}
              {rank && <span className="text-muted-foreground"> · {rankLabel(rank)}</span>}
            </div>
          </div>
        </div>
        {rank ? (
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2 rounded-sm border border-border bg-card px-3 py-2 text-navy-ink">
              <Check size={16} strokeWidth={3} className="shrink-0 text-success" /> {standardOk} of {marked.length} patrol vehicles
            </li>
            <li className={`flex items-center gap-2 rounded-sm border px-3 py-2 ${ghostOk ? "border-border bg-card text-navy-ink" : "border-dashed border-border bg-panel/60 text-muted-foreground"}`}>
              {ghostOk ? <Check size={16} strokeWidth={3} className="shrink-0 text-success" /> : <Lock size={14} className="shrink-0" />} Ghosted liveries
            </li>
            <li className="flex items-center gap-2 rounded-sm border border-dashed border-border bg-panel/60 px-3 py-2 text-muted-foreground">
              <Info size={14} className="shrink-0" /> Division liveries need membership
            </li>
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No rank role was found on your Discord account, so we can&apos;t show your personal authorization.
          </p>
        )}
      </div>

      {/* Livery rules */}
      <div>
        <h3 className="mb-1 text-2xl font-semibold uppercase text-navy-ink">Livery Rules</h3>
        <p className="mb-4 text-muted-foreground">Who may use each kind of livery, on any vehicle that has it.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(Object.keys(LIVERY_KINDS) as LiveryKind[])
            .filter((k) => k !== "ciuGhost" && k !== "ciuK9" && k !== "aduCommand")
            .map((k) => (
              <div key={k} className="card flex flex-col p-4">
                <span className={`self-start rounded-sm border px-2 py-0.5 font-display text-xs uppercase tracking-wider ${KIND_STYLE[k]}`}>{LIVERY_KINDS[k].label}</span>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{LIVERY_KINDS[k].description}</p>
                <div className="mt-3 border-t border-border pt-2 font-display text-xs uppercase tracking-wider text-navy">{LIVERY_KINDS[k].who}</div>
              </div>
            ))}
        </div>
      </div>

      {/* Fleet */}
      {CATEGORIES.map((cat) => {
        const list = FLEET.filter((v) => v.category === cat);
        if (!list.length) return null;
        return (
          <div key={cat}>
            <h3 className="mb-4 text-2xl font-semibold uppercase text-navy-ink">{cat}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {list.map((v) => (
                <article key={v.key} className="card overflow-hidden">
                  <div className="flex items-center justify-between gap-3 bg-navy px-5 py-2.5 text-white">
                    <span className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.16em] text-white/80">
                      <Car size={15} className="text-gold" /> {v.year}
                    </span>
                    {v.liveries.some((l) => l.kind === "standard") && (
                      <span className="rounded-sm bg-gold px-2 py-0.5 font-display text-xs uppercase tracking-wider text-gold-foreground">
                        {minRankText(v.minRank)}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="font-display text-xs uppercase tracking-[0.16em] text-muted-foreground">In-game name</div>
                    <h4 className="text-xl font-semibold uppercase leading-tight text-navy-ink">
                      {v.erlc} <span className="text-muted-foreground">{v.year}</span>
                    </h4>
                    {v.real && <div className="mt-0.5 text-sm text-muted-foreground">{v.real}</div>}
                    {(v.note || v.slicktop) && (
                      <p className="mt-3 border-l-[3px] border-gold bg-panel px-3 py-2 text-sm text-foreground/90">
                        {v.slicktop && <strong>Slick top. </strong>}
                        {v.note}
                      </p>
                    )}
                    <div className="mt-4 font-display text-xs uppercase tracking-[0.16em] text-muted-foreground">FHP liveries</div>
                    <ul className="mt-1.5 space-y-1.5">
                      {v.liveries.map((l) => {
                        const ok = rankAuthorizes(rank, v, l, seat);
                        return (
                          <li key={l.name} className="flex flex-wrap items-center gap-2 text-sm">
                            <span className={`rounded-sm border px-2 py-0.5 font-display text-xs tracking-wider ${KIND_STYLE[l.kind]}`}>{l.name}</span>
                            <span className="text-muted-foreground">{whoMayUse(v, l)}</span>
                            {rank && ok !== "division" && (
                              <span className="ml-auto">
                                <Status ok={ok === "yes"} />
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      })}

      <div className="flex gap-3 border-l-4 border-gold bg-panel px-5 py-4 text-sm text-muted-foreground">
        <Info size={18} className="mt-0.5 shrink-0 text-navy" />
        Higher ranks may use any vehicle authorized for the ranks below them. Division liveries (K-9, CIU, CVE, SRT, ADU)
        are only for members of that division while on that duty. Large SUVs may not engage smaller vehicles in
        pursuit (SOP 4.01). Questions about vehicle authorization go to your chain of command.
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 2 — Standard Operating Procedure                            */
/* ------------------------------------------------------------------ */

function Subsection({ s }: { s: SopSubsection }) {
  return (
    <div className="grid gap-x-5 gap-y-2 px-6 py-5 sm:grid-cols-[4.5rem_1fr]">
      <div>
        <span className="inline-block min-w-14 rounded-sm bg-navy px-2 py-0.5 text-center font-display tracking-wider text-gold">
          {s.num}
        </span>
      </div>
      <div className="min-w-0">
        <h5 className="font-display text-lg uppercase leading-snug text-navy-ink">{s.title}</h5>
        {s.body.map((p, i) =>
          typeof p === "string" ? (
            <p key={i} className="mt-2 leading-relaxed text-foreground/90">
              {p}
            </p>
          ) : (
            <p key={i} className="mt-3 border-l-[3px] border-gold bg-panel px-4 py-3 leading-relaxed text-foreground/90">
              <strong className="text-navy-ink">{p.lead}</strong> {p.text}
            </p>
          ),
        )}
      </div>
    </div>
  );
}

function StandardOperatingProcedure() {
  const count = (id: string) => SOP.find((x) => x.id === id)!.groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id="sop" className="scroll-mt-48 space-y-10 border-t border-border pt-12">
      <header>
        <div className="eyebrow mb-1">Section 2</div>
        <h2 className="text-4xl font-semibold uppercase text-navy-ink">{SOP_META.title}</h2>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          The {SOP_META.subtitle}. Every trooper is expected to know and follow these procedures on and off patrol.
        </p>
        <p className="mt-2 font-display text-sm uppercase tracking-[0.16em] text-muted-foreground">
          Author: <span className="text-navy-ink">{SOP_META.author}</span>
        </p>
      </header>

      {/* Contents */}
      <div className="grid gap-4 sm:grid-cols-2">
        {SOP.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="card group overflow-hidden transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between gap-3 bg-navy px-5 py-2.5 text-white">
              <span className="font-display text-xs uppercase tracking-[0.16em] text-white/80">Section {s.numeral}</span>
              <span className="rounded-sm bg-gold px-2 py-0.5 font-display text-xs uppercase tracking-wider text-gold-foreground">
                {count(s.id)} subsections
              </span>
            </div>
            <div className="px-5 py-4">
              <h4 className="text-xl font-semibold uppercase leading-tight text-navy-ink group-hover:text-navy">{s.title}</h4>
              {s.groups.some((g) => g.title) && (
                <p className="mt-1 text-sm text-muted-foreground">{s.groups.map((g) => g.title).filter(Boolean).join(" · ")}</p>
              )}
            </div>
          </a>
        ))}
      </div>

      {SOP.map((s) => (
        <article key={s.id} id={s.id} className="card scroll-mt-48 overflow-hidden">
          <div className="flex items-center gap-4 bg-navy px-6 py-4 text-white">
            <span className="font-display text-3xl text-gold">{s.numeral}</span>
            <div>
              <div className="font-display text-xs uppercase tracking-[0.18em] text-white/70">Section {s.numeral}</div>
              <h3 className="text-2xl font-semibold uppercase leading-tight">{s.title}</h3>
            </div>
          </div>
          {s.groups.map((g, gi) => (
            <div key={gi}>
              {g.title && (
                <div className="border-y border-border bg-panel px-6 py-2 font-display text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {g.title}
                </div>
              )}
              <div className="divide-y divide-border">
                {g.items.map((it) => (
                  <Subsection key={`${s.id}-${it.num}`} s={it} />
                ))}
              </div>
            </div>
          ))}
        </article>
      ))}
    </section>
  );
}
