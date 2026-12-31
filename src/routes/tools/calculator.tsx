import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { estimateCosts, parsePrice, type CostRow } from "@/lib/calculator";
import { breadcrumb, pageHead } from "@/lib/site";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/tools/calculator")({
  head: () =>
    pageHead({
      path: "/tools/calculator",
      title: "Subscription cost calculator: month, year, 5 years | Offramp",
      description: "Add your weekly, monthly, quarterly and yearly subscriptions and see what they cost per month, per year and over five years. Nothing is saved or sent.",
      jsonLd: [breadcrumb([["Directory", "/"], ["Cost calculator", "/tools/calculator"]])],
    }),
  component: Calculator,
});

// The price stays text while it is typed, so "0,99" and "0.5" can be entered normally.
type Row = { id: number; name: string; price: string; cycle: CostRow["cycle"] };
const EXAMPLES: Row[] = [
  { id: 1, name: "Streaming", price: "13.99", cycle: "month" },
  { id: 2, name: "Music", price: "10.99", cycle: "month" },
  { id: 3, name: "Cloud storage", price: "29.99", cycle: "year" },
];

function Calculator() {
  const [rows, setRows] = useState<Row[]>(EXAMPLES);
  const [example, setExample] = useState(true);
  const nextId = useRef(4);
  const blank = (): Row => ({ id: nextId.current++, name: "", price: "", cycle: "month" });
  const { monthly, annual, fiveYear } = estimateCosts(rows.map((r) => ({ ...r, price: parsePrice(r.price) ?? 0 })));
  const change = (next: Row[]) => { setExample(false); setRows(next); };
  const set = (i: number, p: Partial<Row>) => change(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const fmt = (n: number) => n.toLocaleString("en-IE", { style: "currency", currency: "EUR" });

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="rise text-4xl font-extrabold tracking-tight">Subscription cost calculator</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Estimated recurring spend at today’s prices, with no price increases assumed. The list is not saved. Refunds, cancellation fees, notice periods and contractual obligations are excluded.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {example && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-secondary p-3 text-sm"><p>These three rows are examples, not real prices.</p><Button variant="outline" onClick={() => change([blank()])}>Start with an empty list</Button></div>}
          {!rows.length && <p className="rounded-lg border border-dashed border-ink p-5 text-sm text-muted-foreground">The list is empty. Add your first subscription.</p>}
          {rows.map((r, i) => { const bad = r.price.trim() !== "" && parsePrice(r.price) === null; return (
            <div key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-ink bg-card p-3">
              <input aria-label={`Name of subscription ${i + 1}`} placeholder="Name" maxLength={60} value={r.name} onChange={(e) => set(i, { name: e.target.value })} className="min-h-11 w-full min-w-0 rounded-lg bg-transparent px-2 py-2 font-semibold sm:w-auto sm:flex-1" />
              <input aria-label={`Price in euros of ${r.name || `subscription ${i + 1}`}`} inputMode="decimal" placeholder="0.00" value={r.price} aria-invalid={bad} onChange={(e) => set(i, { price: e.target.value })} className="min-h-11 w-24 rounded-lg bg-muted px-3 py-2 font-mono aria-invalid:ring-2 aria-invalid:ring-destructive" />
              <select aria-label={`Billing cycle of ${r.name || `subscription ${i + 1}`}`} value={r.cycle} onChange={(e) => set(i, { cycle: e.target.value as Row["cycle"] })} className="min-h-11 rounded-lg bg-muted px-3 py-2">
                <option value="week">/ week</option><option value="month">/ month</option><option value="quarter">/ quarter</option><option value="year">/ year</option>
              </select>
              <Button variant="outline" aria-label={`Remove ${r.name || `subscription ${i + 1}`}`} onClick={() => change(rows.filter((_, j) => j !== i))} className="ml-auto h-11 w-11 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
              {bad && <p role="alert" className="w-full px-2 text-sm text-destructive">Enter an amount such as 9.99.</p>}
            </div>
          ); })}
          <Button variant="outline" onClick={() => change([...rows, blank()])} className="inline-flex h-12 items-center gap-2 rounded-lg border border-dashed border-ink px-4 py-3 font-semibold hover:bg-secondary"><Plus className="h-4 w-4" /> Add subscription</Button>
        </div>
        <aside aria-label="Totals" aria-live="polite" className="h-fit rounded-lg border border-ink bg-ink p-6 text-ink-foreground shadow-[var(--shadow-pop)] lg:sticky lg:top-24">
          <Stat label="Per month" v={fmt(monthly)} />
          <Stat label="Per year" v={fmt(annual)} />
          <Stat label="Over 5 years" v={fmt(fiveYear)} big />
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, v, big }: { label: string; v: string; big?: boolean }) {
  return (
    <div className="border-b border-ink-foreground/15 py-4 last:border-0">
      <p className="font-mono text-xs uppercase tracking-wider opacity-70">{label}</p>
      <p className={`font-extrabold tabular-nums ${big ? "text-4xl text-primary" : "text-2xl"}`}>{v}</p>
    </div>
  );
}
