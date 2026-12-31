import { Link, createFileRoute } from "@tanstack/react-router";
import { databaseConnected } from "@/lib/backend";
import { REVIEW_DAYS, comparedCount, edition, lastRead, latestComparison, longDate, reviewStatus, services } from "@/lib/services";
import { breadcrumb, pageHead } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      path: "/about",
      title: "Methodology: how Offramp checks cancellation routes",
      description: "What the source labels mean, when each guide was compared with the provider's official page, what was never tested, and who approves a change.",
      type: "article",
      jsonLd: [breadcrumb([["Directory", "/"], ["Methodology", "/about"]])],
    }),
  component: About,
});

const items = [
  ["Cancellation shortcut", "A provider-owned link directly related to cancellation or membership management. It is not guaranteed to open the final confirmation step."],
  ["Account starting point", "The provider's account or subscription area where cancellation normally begins after sign-in."],
  ["Official help article", "The provider's own documentation, used when no stable direct link exists."],
];

function About() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Edition {edition}</p>
      <h1 className="rise mt-3 text-4xl font-extrabold tracking-tight">Direct routes, not false promises.</h1>
      <p className="mt-6 text-lg text-muted-foreground">Offramp catalogs provider-owned subscription management and cancellation information. There is no account connection, refund service, browser bypass, or ability to cancel on your behalf. Visiting a page never means your plan is canceled — the provider's confirmation does.</p>
      <div className="mt-10 grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-ink bg-card p-5"><p className="text-4xl font-extrabold text-primary">{services.length}</p><p className="font-mono text-xs uppercase">source-linked guides</p></div>
        <div className="rounded-lg border border-ink bg-card p-5"><p className="text-4xl font-extrabold text-primary">{comparedCount}</p><p className="font-mono text-xs uppercase">compared with the official page</p></div>
      </div>
      <h2 className="mt-14 text-2xl font-extrabold">Three route classifications</h2>
      <div className="mt-4 space-y-3">
        {items.map(([t, d], i) => (
          <div key={t} className="flex gap-4 rounded-lg border border-ink bg-card p-5">
            <span className="font-mono text-2xl font-bold text-primary">0{i + 1}</span>
            <div><p className="font-bold">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          </div>
        ))}
      </div>
      <h2 className="mt-14 text-2xl font-extrabold">Source-linked, not independently verified</h2>
      <p className="mt-4 text-muted-foreground">Each guide carries one of four labels. None of them means that somebody signed in and cancelled a plan.</p>
      <dl className="mt-4 space-y-3 text-muted-foreground">
        <div><dt className="font-bold text-foreground">Compared with official page</dt><dd>The text of the provider’s page was read with software help and the steps were matched with it. The last comparison was on {longDate(latestComparison)}.</dd></div>
        <div><dt className="font-bold text-foreground">Imported source review</dt><dd>The first edition recorded a check and its date. The page could not be read again, usually because the provider blocks automated reading.</dd></div>
        <div><dt className="font-bold text-foreground">Needs re-review</dt><dd>The last reading is more than {REVIEW_DAYS} days old.</dd></div>
        <div><dt className="font-bold text-foreground">Reference only</dt><dd>No reading of the steps is recorded. Use the official link.</dd></div>
      </dl>
      <h2 className="mt-10 text-2xl font-extrabold">Corrections & accountability</h2><p className="mt-3 text-muted-foreground">{databaseConnected() ? "Issue reports enter a private queue. " : "The report form is switched off at the moment. "}Evidence alerts never automatically rewrite instructions. A person must approve a change before it is published. No reviewer or publisher is named yet. No universal fee, refund or notice-period claims are made.</p>
      <h2 className="mt-10 text-2xl font-extrabold">Every guide and its source</h2>
      <ul className="mt-4 divide-y divide-border rounded-lg border border-ink bg-card">
        {services.map((s) => (
          <li key={s.id} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-2 sm:gap-4">
            <span><Link to="/cancel/$id" params={{ id: s.id }} className="font-semibold underline decoration-border underline-offset-4">{s.name}</Link><span className="mt-1 block text-xs text-muted-foreground">{reviewStatus(s)}{lastRead(s) ? `, ${longDate(lastRead(s))}` : ""}</span></span>
            <a href={s.source} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline sm:text-right">{s.source_title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
