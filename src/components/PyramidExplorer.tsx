'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import type { Category, CategorySlug, EvidenceStatus, Tier, TierId } from '@/lib/types';
import type { EntitySummary } from '@/lib/summaries';
import { pyramidBands, pointsAttr } from '@/lib/pyramid';
import { EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER } from '@/lib/evidence';
import { loadPrefs, savePrefs } from '@/lib/prefs';
import { useIsClient } from '@/lib/use-client';
import { EvidenceBadge, statusClass } from './Badges';
import { EntityCard } from './EntityCard';

type Sel = TierId | 'none' | null;
type View = 'source-map' | 'evidence';

const W = 300;
const H = 330;
const LABEL_X = 330;
const TOTAL = 560;

function countBy(list: EntitySummary[]): Record<EvidenceStatus, number> {
  const out = Object.fromEntries(EVIDENCE_STATUS_ORDER.map((s) => [s, 0])) as Record<EvidenceStatus, number>;
  for (const e of list) out[e.evidenceStatus]++;
  return out;
}

type ExplorerProps = { tiers: Tier[]; categories: Category[]; entities: EntitySummary[] };

export function PyramidExplorer(props: ExplorerProps) {
  const client = useIsClient();
  return <Explorer key={client ? 'client' : 'server'} client={client} {...props} />;
}

/** Initial state from the URL (?tier=, ?category=, ?view=) and the stored view preference. Client only. */
function readInitial(order: TierId[], categories: Category[]): { sel: Sel; cat: CategorySlug | null; view: View } {
  const p = new URLSearchParams(window.location.search);
  const t = p.get('tier');
  const c = p.get('category');
  const v = p.get('view');
  return {
    sel: t && (order.includes(t as TierId) || t === 'none') ? (t as Sel) : null,
    cat: c && categories.some((x) => x.slug === c) ? (c as CategorySlug) : null,
    view: v === 'evidence' || v === 'source-map' ? v : loadPrefs().pyramidView,
  };
}

function Explorer({ tiers, categories, entities, client }: ExplorerProps & { client: boolean }) {
  const order = useMemo(() => [...tiers].sort((a, b) => a.order - b.order).map((t) => t.id), [tiers]);
  const tierById = useMemo(() => Object.fromEntries(tiers.map((t) => [t.id, t])) as Record<TierId, Tier>, [tiers]);
  const catBySlug = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])) as Record<CategorySlug, Category>, [categories]);
  const bands = useMemo(() => pyramidBands(order, W, H, 10), [order]);

  const [initial] = useState(() => (client ? readInitial(order, categories) : { sel: null, cat: null, view: 'source-map' as View }));
  const [sel, setSel] = useState<Sel>(initial.sel);
  const [cat, setCat] = useState<CategorySlug | null>(initial.cat);
  const [view, setView] = useState<View>(initial.view);

  // Keep the URL in step with the selection so views can be shared.
  useEffect(() => {
    if (!client) return;
    const p = new URLSearchParams();
    if (sel) p.set('tier', sel);
    if (cat) p.set('category', cat);
    if (view === 'evidence') p.set('view', 'evidence');
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [sel, cat, view, client]);

  const changeView = (v: View) => {
    setView(v);
    savePrefs({ pyramidView: v });
  };

  const inTier = (t: Sel) => entities.filter((e) => (t === 'none' ? e.tier === null : t ? e.tier === t : true));
  const selected = inTier(sel);
  const catsHere = useMemo(() => {
    const m = new Map<CategorySlug, number>();
    for (const e of selected) for (const c of e.categories) m.set(c, (m.get(c) ?? 0) + 1);
    return categories.filter((c) => m.has(c.slug)).map((c) => ({ c, n: m.get(c.slug)! }));
  }, [selected, categories]);
  const shown = cat ? selected.filter((e) => e.categories.includes(cat)) : selected;

  const pick = (t: Sel) => {
    setSel((cur) => (cur === t ? null : t));
    setCat(null);
  };

  const pendingCount = entities.filter((e) => e.tier === null).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6" data-hydrating={client ? undefined : ''}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Pyramid view" className="inline-flex rounded-sm border border-border p-0.5">
          {(['source-map', 'evidence'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => changeView(v)}
              className={`rounded-sm px-3 py-1.5 text-sm ${view === v ? 'bg-gold text-[#12110f]' : 'text-muted hover:text-text'}`}
              data-testid={`view-${v}`}
            >
              {v === 'source-map' ? 'Source-map view' : 'Evidence view'}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">
          {view === 'source-map'
            ? 'Shows the tiers as the source map names them. Placement is the mapmaker’s claim.'
            : 'Colours each tier by the evidence status of the records placed in it.'}
        </p>
      </div>

      {/* Desktop / tablet: diagram + panel */}
      <div className="hidden gap-8 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <svg viewBox={`-6 -6 ${TOTAL + 12} ${H + 12}`} className="w-full" role="group" aria-label="Source-map tiers. Select a tier to list its records.">
            <defs>
              {bands.map((b) => (
                <clipPath key={b.tier} id={`clip-${b.tier}`}>
                  <polygon points={pointsAttr(b.points)} />
                </clipPath>
              ))}
            </defs>
            {bands.map((b) => {
              const t = tierById[b.tier];
              const list = inTier(b.tier);
              const isSel = sel === b.tier;
              const counts = countBy(list);
              const left = W / 2 - b.halfBottom;
              const width = b.halfBottom * 2;
              let acc = 0;
              const edgeX = W / 2 + (b.halfTop + b.halfBottom) / 2;
              return (
                <g
                  key={b.tier}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${t.name} ${t.subtitle}: ${list.length} records${view === 'evidence' ? `, ${EVIDENCE_STATUS_ORDER.map((s) => `${counts[s]} ${EVIDENCE_STATUS[s].label.toLowerCase()}`).join(', ')}` : ''}`}
                  onClick={() => pick(b.tier)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pick(b.tier);
                    }
                  }}
                  className="cursor-pointer focus:outline-none [&:focus-visible>polygon.band-outline]:stroke-[var(--gold-strong)] [&:focus-visible>polygon.band-outline]:stroke-[3]"
                  data-testid={`tier-${b.tier}`}
                >
                  <polygon points={pointsAttr(b.points)} fill="var(--surface-2)" />
                  {view === 'source-map' ? (
                    <polygon points={pointsAttr(b.points)} fill={`var(--tier-${b.tier})`} fillOpacity={isSel ? 0.42 : 0.2} />
                  ) : list.length ? (
                    <g clipPath={`url(#clip-${b.tier})`}>
                      {EVIDENCE_STATUS_ORDER.map((s) => {
                        const w = (counts[s] / list.length) * width;
                        const x = left + acc;
                        acc += w;
                        return w > 0 ? <rect key={s} x={x} y={b.yTop} width={w} height={b.yBottom - b.yTop} fill={`var(--ev-${s})`} fillOpacity={isSel ? 0.75 : 0.5} /> : null;
                      })}
                    </g>
                  ) : null}
                  <polygon
                    className="band-outline"
                    points={pointsAttr(b.points)}
                    fill="none"
                    stroke={isSel ? 'var(--gold-strong)' : `var(--tier-${b.tier})`}
                    strokeWidth={isSel ? 2.5 : 1.25}
                  />
                  <line x1={edgeX + 6} y1={b.centerY} x2={LABEL_X - 8} y2={b.centerY} stroke="var(--border-strong)" strokeWidth={0.75} strokeDasharray="1 4" />
                  <text x={LABEL_X} y={b.centerY - 2}>
                    <tspan fontSize={18} fill={isSel ? 'var(--gold-strong)' : 'var(--text)'} fontFamily="var(--font-display), Georgia, serif" fontWeight={600}>
                      {t.name}
                    </tspan>{' '}
                    <tspan x={LABEL_X} dy={17} fontSize={12} fill="var(--muted)">
                      {t.subtitle}
                    </tspan>
                  </text>
                </g>
              );
            })}
            {/* Counts sit outside the band buttons so each button's name starts with its visible label. */}
            <g aria-hidden="true" pointerEvents="none">
              {bands.map((b) => (
                <text key={b.tier} x={W / 2} y={b.centerY + 5} textAnchor="middle" fontSize={13} fill="var(--text)" fontFamily="var(--font-mono), monospace">
                  {inTier(b.tier).length}
                </text>
              ))}
            </g>
          </svg>
          <button
            type="button"
            onClick={() => pick('none')}
            aria-pressed={sel === 'none'}
            className={`mt-4 w-full rounded-sm border border-dashed px-4 py-3 text-left text-sm ${sel === 'none' ? 'border-gold text-gold' : 'border-border-strong text-muted hover:text-text'}`}
            data-testid="tier-none"
          >
            <span className="font-medium">Not yet placed · {pendingCount} records</span>
            <span className="block text-xs opacity-90">Records whose tier on the poster could not be verified. They are not assigned a tier by guesswork.</span>
          </button>
          {view === 'evidence' ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Evidence colour key">
              {EVIDENCE_STATUS_ORDER.map((s) => (
                <li key={s} className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="inline-block h-3 w-3 rounded-[2px]" style={{ background: `var(--ev-${s})` }} aria-hidden="true" />
                  {EVIDENCE_STATUS[s].label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div aria-live="polite" className="min-w-0">
          {sel === null ? (
            <div className="rounded-sm border border-border bg-surface p-5">
              <h2 className="text-2xl text-text">Select a tier</h2>
              <p className="mt-2 text-muted">
                Each band lists the records placed in that tier. Most records sit in a tier only because the tier’s own title names their subject
                (“by definition”). Others stay unplaced until their position on the poster is confirmed.
              </p>
              <p className="mt-3 text-sm text-faint">Keyboard: Tab to a band, then press Enter or Space.</p>
            </div>
          ) : (
            <TierPanel
              sel={sel}
              tier={sel === 'none' ? null : tierById[sel]}
              view={view}
              catsHere={catsHere}
              cat={cat}
              setCat={setCat}
              shown={shown}
              total={selected.length}
              catBySlug={catBySlug}
            />
          )}
        </div>
      </div>

      {/* Mobile: tier accordion with searchable lists */}
      <MobileTiers tiers={[...tiers].sort((a, b) => b.order - a.order)} entities={entities} view={view} initial={sel} />
    </div>
  );
}

function TierPanel({
  sel,
  tier,
  view,
  catsHere,
  cat,
  setCat,
  shown,
  total,
  catBySlug,
}: {
  sel: Sel;
  tier: Tier | null;
  view: View;
  catsHere: { c: Category; n: number }[];
  cat: CategorySlug | null;
  setCat: (c: CategorySlug | null) => void;
  shown: EntitySummary[];
  total: number;
  catBySlug: Record<CategorySlug, Category>;
}) {
  const byStatus = EVIDENCE_STATUS_ORDER.map((s) => ({ s, list: shown.filter((e) => e.evidenceStatus === s) })).filter((g) => g.list.length);
  return (
    <div className="space-y-4" data-testid="tier-panel">
      <div className="rounded-sm border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-wider text-faint">{tier ? `Tier ${tier.order} · as named on the source map` : 'Unplaced records'}</p>
        <h2 className="mt-1 text-3xl text-text">{tier ? tier.sourceLabel : 'Not yet placed'}</h2>
        {tier ? (
          <>
            <p className="mt-3 text-sm text-muted">
              <strong className="text-ev-unverified">Source-map claim. </strong>
              {tier.sourceMapDescription}
            </p>
            <p className="mt-2 text-sm text-muted">
              <strong className="text-ev-interpretive">Interpretation. </strong>
              {tier.interpretiveNote}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted">
            These records were researched as documented examples of a category band, but their tier on the poster could not be verified. Importing the
            poster label list will place them.
          </p>
        )}
      </div>

      {catsHere.length ? (
        <div>
          <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">Filter by category band</h3>
          <ul className="flex flex-wrap gap-2">
            <li>
              <button
                type="button"
                aria-pressed={cat === null}
                onClick={() => setCat(null)}
                className={`rounded-sm border px-2.5 py-1 text-sm ${cat === null ? 'border-gold text-gold' : 'border-border text-muted hover:text-text'}`}
              >
                All · {total}
              </button>
            </li>
            {catsHere.map(({ c, n }) => (
              <li key={c.slug}>
                <button
                  type="button"
                  aria-pressed={cat === c.slug}
                  onClick={() => setCat(cat === c.slug ? null : c.slug)}
                  className={`rounded-sm border px-2.5 py-1 text-sm ${cat === c.slug ? 'border-gold text-gold' : 'border-border text-muted hover:text-text'}`}
                  data-testid={`subcat-${c.slug}`}
                >
                  {c.short} · {n}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {shown.length === 0 ? (
        <p className="rounded-sm border border-dashed border-border-strong p-5 text-muted" role="status">
          No records in this {sel === 'none' ? 'group' : 'tier'} yet{cat ? ` for ${catBySlug[cat].short}` : ''}.
          {sel !== 'none' && !cat ? (
            <span className="mt-2 block text-sm">
              A record is placed in a tier only when the imported source-map data puts it there, or when the tier’s own definition names its kind.
              Nothing in the atlas meets either test for this tier yet, so its records are listed under “Not yet placed” until the label list is
              imported.
            </span>
          ) : null}
        </p>
      ) : view === 'evidence' ? (
        byStatus.map((g) => (
          <section key={g.s} aria-label={EVIDENCE_STATUS[g.s].label}>
            <h3 className={`mb-2 flex items-center gap-2 font-sans text-sm font-semibold ${statusClass(EVIDENCE_STATUS[g.s].token)}`}>
              <EvidenceBadge status={g.s} /> <span className="text-muted">{g.list.length}</span>
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {g.list.map((e) => (
                <li key={e.id}>
                  <EntityCard e={e} headingLevel={4} />
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {shown.map((e) => (
            <li key={e.id}>
              <EntityCard e={e} headingLevel={3} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MobileTiers({ tiers, entities, view, initial }: { tiers: Tier[]; entities: EntitySummary[]; view: View; initial: Sel }) {
  const [q, setQ] = useState('');
  const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const match = (e: EntitySummary) => {
    if (!q.trim()) return true;
    const n = norm(q.trim());
    return [e.name, e.sourceSpelling ?? '', ...e.aliases].some((x) => norm(x).includes(n));
  };
  const groups: { id: Sel; title: string; sub: string; list: EntitySummary[] }[] = [
    ...tiers.map((t) => ({ id: t.id as Sel, title: t.name, sub: t.subtitle, list: entities.filter((e) => e.tier === t.id && match(e)) })),
    { id: 'none', title: 'Not yet placed', sub: 'Tier unverified', list: entities.filter((e) => e.tier === null && match(e)) },
  ];
  return (
    <div className="md:hidden" data-testid="mobile-tiers">
      <label className="relative mb-3 block">
        <span className="sr-only">Filter records by name</span>
        <Search size={16} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter by name or alias"
          className="w-full rounded-sm border border-border bg-surface py-2.5 pr-9 pl-9 text-base text-text placeholder:text-faint"
        />
        {q ? (
          <button type="button" onClick={() => setQ('')} className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-muted" aria-label="Clear filter">
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </label>
      <div className="divide-y divide-border rounded-sm border border-border bg-surface">
        {groups.map((g) => (
          <details key={String(g.id)} open={initial === g.id || (!!q && g.list.length > 0)} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5">
              <span className="flex-1">
                <span className="block font-display text-xl text-text">{g.title}</span>
                <span className="block text-xs text-muted">{g.sub}</span>
              </span>
              <span className="font-mono text-sm text-muted">{g.list.length}</span>
              <span aria-hidden="true" className="text-faint transition-transform group-open:rotate-90">
                ›
              </span>
            </summary>
            {g.list.length ? (
              <ul className="space-y-1 px-3 pb-3">
                {g.list.map((e) => (
                  <li key={e.id}>
                    <Link href={`/entities/${e.id}/`} className="flex items-center justify-between gap-2 rounded-sm px-2 py-2 hover:bg-surface-2">
                      <span className="text-text">{e.name}</span>
                      {view === 'evidence' ? <EvidenceBadge status={e.evidenceStatus} /> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 pb-4 text-sm text-muted">No matching records.</p>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
