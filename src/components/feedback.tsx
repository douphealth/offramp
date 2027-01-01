import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sendReport } from '@/lib/send-report';
export function Feedback({ kind, initial = '' }: { kind: 'issue' | 'request'; initial?: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(initial);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [problem, setProblem] = useState('');
  return <div className="mt-4">
    <Button variant="outline" onClick={() => setOpen(!open)} aria-expanded={open}><MessageSquare />{kind === 'issue' ? 'Report an issue' : 'Request a service'}</Button>
    {open && <form className="mt-4 space-y-3" onSubmit={async e => { e.preventDefault(); const website = new FormData(e.currentTarget).get('website'); setState('sending'); setProblem(''); const error = await sendReport({ kind, message, website }); setProblem(error ?? ''); setState(error ? 'idle' : 'sent'); }}>
      <div className="sr-only" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" placeholder="Leave this empty" /></div>
      <label className="block text-sm font-semibold" htmlFor={`feedback-${kind}`}>{kind === 'issue' ? 'What changed or went wrong?' : 'Which service is missing?'}</label>
      <textarea id={`feedback-${kind}`} required minLength={5} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} className="min-h-24 w-full rounded-md border border-border bg-card p-3" />
      <p className="text-xs text-muted-foreground">Do not include passwords, account numbers, receipts, or financial documents. No reply address is collected.</p>
      <Button type="submit" disabled={state !== 'idle'}><Send />Send message</Button>
      <p role="status" className="text-sm">{state === 'sending' ? 'Sending' : state === 'sent' ? 'Sent — thank you. Your message is awaiting review.' : problem}</p>
    </form>}
  </div>;
}
