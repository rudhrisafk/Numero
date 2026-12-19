import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { answer, suggestions, type Ctx, type Reply } from '../assistant/answer';

interface Msg { from: 'me' | 'bot'; text: string; followUps?: string[]; source?: string }
const HELLO: Msg = { from: 'bot', text: 'Namaste! Ask me about Kundli matching, Janam Kundli or numerology. Once your result is ready I can answer from your own chart.' };

export default function Assistant({ ctx }: { ctx: Omit<Ctx, 'now'> }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (open) { input.current?.focus(); end.current?.scrollIntoView({ block: 'end' }); } }, [open, msgs]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); opener.current?.focus(); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const ask = (q: string) => {
    const t = q.trim().slice(0, 300);
    if (!t) return;
    let r: Reply;
    try { r = answer(t, { ...ctx, now: new Date() }); } catch { r = { text: 'Something went wrong while answering. Please try asking in a different way.' }; }
    setMsgs((m) => [...m, { from: 'me', text: t }, { from: 'bot', ...r }]);
    setText('');
  };
  const chips = suggestions({ ...ctx, now: new Date() });

  return (
    <div className="no-print">
      {!open && <button ref={opener} className="ai-fab" onClick={() => setOpen(true)} aria-label="Open assistant" aria-haspopup="dialog"><MessageCircle aria-hidden className="size-6" /><span className="ai-fab-label">Ask</span></button>}
      {open && (
        <div className="ai-panel" role="dialog" aria-label="Assistant" aria-modal="false">
          <header className="ai-head"><div><b>Assistant</b><span>Answers from this app’s knowledge and your result</span></div>
            <button className="ai-x" onClick={() => { setOpen(false); opener.current?.focus(); }} aria-label="Close assistant"><X aria-hidden className="size-5" /></button></header>
          <div className="ai-log" role="log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`ai-msg ${m.from}`}>
                <p>{m.text}</p>
                {m.source && <small>Source: {m.source}</small>}
                {m.followUps && i === msgs.length - 1 && <div className="ai-chips">{m.followUps.map((f) => <button key={f} onClick={() => ask(f)}>{f}</button>)}</div>}
              </div>
            ))}
            {msgs.length === 1 && <div className="ai-chips">{chips.map((f) => <button key={f} onClick={() => ask(f)}>{f}</button>)}</div>}
            <div ref={end} />
          </div>
          <form className="ai-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label className="sr-only" htmlFor="ai-q">Your question</label>
            <input id="ai-q" ref={input} className="field" value={text} maxLength={300} autoComplete="off" placeholder="Ask a question…" onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="btn btn-primary ai-send" aria-label="Send question" disabled={!text.trim()}><Send aria-hidden className="size-4" /></button>
          </form>
          <p className="ai-note">Traditional guidance, not a prediction or professional advice.</p>
        </div>
      )}
    </div>
  );
}
