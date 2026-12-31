import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, AlertTriangle, CalendarCheck, Receipt, Copy, Bookmark, BookmarkCheck } from "lucide-react";
import { getService, services, slugify, billingOptions, billingLabels, defaultBilling, lastRead, longDate, matchingRoute, reviewStatus, scopeLabel, officialHostname, type Billing } from "@/lib/services";
import { KindBadge, Mark, ReviewBadge } from "@/components/site";
import { useSaved } from "@/lib/saved";
import { Button } from "@/components/ui/button";
import { Feedback, Outcome } from "@/components/feedback";
import { databaseConnected, readLinkEvidence, type LinkEvidence } from "@/lib/backend";
import { trackExit } from "@/lib/analytics";
import { RenewalReminder, WrittenCancellation } from "@/components/guide-tools";
import { SITE_ORIGIN, breadcrumb, guideDescription, guideTitle, pageHead, shortName } from "@/lib/site";

export const Route = createFileRoute("/cancel/$id")({
  loader: ({ params }) => {
    const s = getService(params.id);
    if (!s) throw notFound();
    return s;
  },
  head: ({ loaderData: s }) => {
    if (!s) return { meta: [{ title: "Guide not found | Offramp" }, { name: "robots", content: "noindex" }] };
    const path = `/cancel/${s.id}`;
    const jsonLd: Record<string, unknown>[] = [breadcrumb([["Directory", "/"], [s.category, `/category/${slugify(s.category)}`], [`Cancel ${shortName(s)}`, path]])];
    // Reference-only guides have no read source, so they are not offered as step-by-step instructions.
    if (reviewStatus(s) !== "Reference only") jsonLd.push({
      "@type": "HowTo", name: `How to cancel ${shortName(s)}`, description: guideDescription(s), url: SITE_ORIGIN + path, inLanguage: "en", dateModified: lastRead(s), isBasedOn: s.source,
      step: s.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
    });
    return pageHead({ path, title: guideTitle(s), description: guideDescription(s), type: "article", jsonLd });
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-4xl font-extrabold">Guide not found</h1><Link to="/" className="mt-6 inline-block text-primary underline">Back to the directory</Link></div>
  ),
  component: Guide,
});

function Guide() {
  const s = Route.useLoaderData();
  const [done, setDone] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const { saved, toggle } = useSaved();
  const [billing, setBilling] = useState<Billing>(defaultBilling(s));
  const [region, setRegion] = useState(s.market === 'greek' ? 'Greece' : '');
  const [linkEvidence, setLinkEvidence] = useState<LinkEvidence | null>(null);
  const [copyError, setCopyError] = useState('');
  useEffect(() => { setDone([]); setBilling(defaultBilling(s)); setRegion(s.market === 'greek' ? 'Greece' : ''); setLinkEvidence(null); }, [s]);
  useEffect(() => { let active = true; void readLinkEvidence(s.id).then((row) => { if (active) setLinkEvidence(row); }); return () => { active = false; }; }, [s.id]);
  const match = matchingRoute(s, billing, region);
  const guide = match.guide;
  const showSteps = match.supported;
  const pct = Math.round((done.length / guide.steps.length) * 100);
  const related = services.filter((x) => x.category === s.category && x.id !== s.id).slice(0, 4);

  return (
    <article className="mx-auto max-w-4xl px-5 py-10">
      <Link to="/" className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Directory</Link>

      <header className="rise mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Mark s={s} size="lg" />
        <div className="flex-1">
          <h1 className="text-4xl font-extrabold  md:text-5xl">Cancel {s.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <Link to="/category/$slug" params={{ slug: slugify(s.category) }} className="hover:text-primary">{s.category}</Link> · <span>{scopeLabel(s)}</span> · <KindBadge kind={s.route_kind} />
          </div>
        </div>
        <Button onClick={() => toggle(s.id)} className="inline-flex items-center gap-2 rounded-full border-2 border-border px-4 py-2 text-sm font-semibold hover:bg-secondary">
          {saved.includes(s.id) ? <><BookmarkCheck className="h-4 w-4 text-primary" /> Saved</> : <><Bookmark className="h-4 w-4" /> Save</>}
        </Button>
      </header>

      <section className="mt-8 border-y border-border py-6">
        <h2 className="text-2xl font-extrabold">Who bills you?</h2>
        <p className="mt-1 text-sm text-muted-foreground">The steps below are for {billing === 'direct' ? `payments to ${shortName(s)} directly` : billing === 'partner' ? 'payments through another provider' : `payments through ${billingLabels[billing]}`}.{billingOptions(s).length > 1 ? ' Your receipt shows a different seller? Choose it here.' : ''}</p>
        <div className="mt-4 flex flex-wrap gap-2">{billingOptions(s).map(b => <Button key={b} variant={billing === b ? 'default' : 'outline'} aria-pressed={billing === b} onClick={() => { setBilling(b); setDone([]); trackExit({ kind: "billing", service_id: s.id, billing: b }); }}>{b === 'direct' ? shortName(s) : billingLabels[b]}</Button>)}</div>
        <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">I’m not sure who bills me</summary><p className="mt-2 text-muted-foreground">Check the seller on your original receipt or the subscription section of your account. An Apple receipt means Apple; a Google Play receipt means Google Play. A card charge alone may not identify the subscription owner. Check other accounts if the subscription is missing. Never upload receipts or bank statements here.</p><p className="mt-2 text-muted-foreground">If you pay with PayPal, stopping its automatic payment does not necessarily end your merchant contract. Confirm cancellation with the merchant too.</p></details>
        <label className="mt-5 block text-sm font-semibold" htmlFor="guide-region">Billing region</label><select id="guide-region" value={region} onChange={e => { setRegion(e.target.value); setDone([]); }} className="mt-2 w-full rounded-md border border-border bg-card p-3 sm:w-72"><option value="">Choose region</option><option value="Greece">Greece</option><option value="US">United States</option><option value="Other">Other / region varies</option></select>
        <p className="mt-2 text-xs text-muted-foreground">Region selection does not imply a local legal or refund review. {s.market_label}.</p>
      </section>
      <div className="sticky top-16 z-30 -mx-5 border-b border-border bg-background/95 px-5 py-4 backdrop-blur sm:static sm:mx-0 sm:px-0"><p className="mb-2 text-sm font-semibold">{billing === 'direct' ? `Paid to ${shortName(s)}` : billingLabels[billing]} · {region || 'Any region'}</p><div className="flex flex-wrap gap-2"><Button asChild size="lg" className="h-auto min-h-12 max-w-full whitespace-normal"><a href={match.destination} onClick={() => { trackExit({ kind: "outbound", service_id: s.id, billing }); }} target="_blank" rel="noopener noreferrer">{match.label}<ArrowUpRight /></a></Button><Button variant="outline" size="icon" title="Copy official link" aria-label="Copy official link" onClick={async () => { try { await navigator.clipboard.writeText(match.destination); setCopied(true); setCopyError(''); setTimeout(() => setCopied(false),1500); } catch { setCopyError('Copy unavailable. Open the official destination instead.'); } }}>{copied ? <Check /> : <Copy />}</Button></div><p className="mt-2 break-all font-mono text-xs text-muted-foreground">{officialHostname(match.destination)}</p><p role="status" className="text-sm">{copyError}</p></div>
      <p className="mt-4 text-sm text-muted-foreground">{match.note}</p>

      {showSteps && <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">{guide.id === s.id ? `Steps to cancel ${shortName(s)}` : `Steps in ${billingLabels[billing]}`}</h2>
          <span className="font-mono text-sm text-muted-foreground">{done.length}/{guide.steps.length} done</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} /></div>
        <ol className="mt-6 space-y-3">
          {guide.steps.map((step, i) => {
            const on = done.includes(i);
            return (
              <li key={i}>
                <Button variant="outline" aria-pressed={on} onClick={() => setDone(on ? done.filter((x) => x !== i) : [...done, i])}
                  className={`h-auto whitespace-normal justify-start flex w-full items-start gap-4 rounded-lg border p-5 text-left transition ${on ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-secondary"}`}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on ? <Check className="h-4 w-4" /> : i + 1}</span>
                  <span className={`pt-1 ${on ? "text-muted-foreground line-through" : ""}`}>{step}</span>
                </Button>
              </li>
            );
          })}
        </ol>
        {pct === 100 && <p className="rise mt-4 rounded-2xl bg-accent p-4 font-semibold text-accent-foreground">Now check that the renewal is really off, and keep the confirmation email. It is your proof.</p>}
      </section>}

      <section aria-label="Before you cancel" className="mt-10 grid gap-4 md:grid-cols-3">
        <Info icon={<AlertTriangle className="h-5 w-5 text-primary" />} title="Watch out">{guide.caution}</Info>
        <Info icon={<CalendarCheck className="h-5 w-5 text-primary" />} title="What happens after">{guide.after}</Info>
        <Info icon={<Receipt className="h-5 w-5 text-primary" />} title="Refunds">{guide.refund_note}</Info>
      </section>
      <section aria-label="Reminder and written cancellation" className="mt-4 grid items-start gap-4 md:grid-cols-2"><RenewalReminder key={s.id} s={s} /><WrittenCancellation key={`letter-${s.id}`} s={s} /></section>

      <section className="mt-10 break-words rounded-lg border border-dashed border-border p-5 font-mono text-xs leading-relaxed text-muted-foreground">
        <p className="uppercase tracking-wider text-foreground">Evidence & scope</p><div className="mt-2"><ReviewBadge s={guide} /></div>
        <a href={guide.source} target="_blank" rel="noopener noreferrer" className="mt-1 block break-words text-sm text-primary underline">{guide.source_title}</a>
        <p className="mt-2">{guide.source_compared_on ? `Steps compared with the text of this official page on ${longDate(guide.source_compared_on)}.` : guide.source_checked_on ? `Source recorded in the imported edition on ${longDate(guide.source_checked_on)}. The page could not be read again since, so open it to check for changes.${guide.source_link_updated_on ? ` The provider moved the page. The link was updated on ${longDate(guide.source_link_updated_on)}.` : ''}` : 'No review of the steps is recorded.'} Signed-in flow: not tested.</p>
        <p className="mt-2">Link check: {linkEvidence ? new Date(linkEvidence.link_checked_at).toLocaleDateString('en-GB') : 'No automated result recorded'}. {linkEvidence?.needs_review ? 'Needs manual re-review.' : 'A working link does not verify the instructions.'}</p>
        <p className="mt-2">Fees, notice periods, data retention and credits are only covered where stated. Confirm those details with your provider.</p>
      </section>
      <section className="mt-8 border-t border-border pt-6"><h2 className="text-xl font-bold">Confirm the cancellation</h2><p className="mt-2 text-sm text-muted-foreground">Check the renewal status and end date in the billing provider’s account. Keep the confirmation email, cancellation reference, and any written fee or equipment-return terms. Ticking steps here or opening a link does not cancel anything.</p><Feedback kind="issue" serviceId={s.id} /></section>
      {databaseConnected() && <Outcome key={`${s.id}-${billing}`} serviceId={s.id} billing={billing} />}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold">Also in {s.category}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <Link key={r.id} to="/cancel/$id" params={{ id: r.id }} className="card-lift flex items-center gap-3 rounded-lg border border-border bg-card p-4 font-semibold">
                <Mark s={r} /> {r.name} <ArrowUpRight className="ml-auto h-4 w-4" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function Info({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 font-bold">{icon}{title}</div>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
