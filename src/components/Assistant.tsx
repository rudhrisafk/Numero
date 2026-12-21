import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Settings2, X } from 'lucide-react';
import { askAi, DEFAULT_MODEL, loadAi, saveAi, type AiConfig } from '../assistant/ai';
import { answer, suggestions, type Ctx, type Reply } from '../assistant/answer';

interface Msg { from: 'me' | 'bot'; text: string; followUps?: string[]; source?: string; q?: string; ai?: boolean }
const HELLO: Msg = { from: 'bot', text: 'Namaste! Ask me about Kundli matching, Janam Kundli or numerology. Once your result is ready I can answer from your own chart.' };

export default function Assistant({ ctx }: { ctx: Omit<Ctx, 'now'> }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [text, setText] = useState('');
  const [cfg, setCfg] = useState<AiConfig | null>(loadAi);
  const [settings, setSettings] = useState(false);
  const [keyIn, setKeyIn] = useState('');
  const [modelIn, setModelIn] = useState(cfg?.model ?? DEFAULT_MODEL);
  const [busy, setBusy] = useState(false);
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

  const ask = async (q: string, forceAi = false) => {
    const t = q.trim().slice(0, 300);
    if (!t || busy) return;
    const c = { ...ctx, now: new Date() };
    let r: Reply;
    try { r = answer(t, c); } catch { r = { text: 'Something went wrong while answering. Please try asking in a different way.' }; }
    setMsgs((m) => forceAi ? m : [...m, { from: 'me', text: t }]);
    setText('');
    if (cfg && (forceAi || !r.source)) {
      setBusy(true);
      try {
        const a = await askAi(t, c, cfg, r.source ? r.text : undefined);
        setMsgs((m) => [...m, { from: 'bot', text: a, source: 'AI (your Gemini key)', ai: true }]);
      } catch (e) {
        setMsgs((m) => [...m, { from: 'bot', ...(forceAi ? { text: (e as Error).message } : r), ...(forceAi ? {} : { q: t }) }, ...(forceAi ? [] : [{ from: 'bot' as const, text: `AI could not answer: ${(e as Error).message}` }])]);
      }
      setBusy(false);
      return;
    }
    setMsgs((m) => [...m, { from: 'bot', ...r, q: t }]);
  };
  const saveCfg = () => {
    const key = keyIn.trim() || cfg?.key || '';
    if (!key) { setSettings(false); return; }
    const next = { key, model: modelIn.trim() || DEFAULT_MODEL };
    saveAi(next); setCfg(next); setKeyIn(''); setSettings(false);
    setMsgs((m) => [...m, { from: 'bot', text: 'AI is on. Questions I cannot answer from the app’s own knowledge will now go to your Gemini key.' }]);
  };
  const removeCfg = () => { saveAi(null); setCfg(null); setKeyIn(''); setSettings(false); };
  const chips = suggestions({ ...ctx, now: new Date() });

  return (
    <div className="no-print">
      {!open && <button ref={opener} className="ai-fab" onClick={() => setOpen(true)} aria-label="Open assistant" aria-haspopup="dialog"><MessageCircle aria-hidden className="size-6" /><span className="ai-fab-label">Ask</span></button>}
      {open && (
        <div className="ai-panel" role="dialog" aria-label="Assistant" aria-modal="false">
          <header className="ai-head"><div><b>Assistant</b><span>Answers from this app’s knowledge and your result</span></div>
            <button className="ai-x" onClick={() => setSettings((v) => !v)} aria-label="AI settings" aria-expanded={settings}><Settings2 aria-hidden className="size-5" /></button>
            <button className="ai-x" onClick={() => { setOpen(false); opener.current?.focus(); }} aria-label="Close assistant"><X aria-hidden className="size-5" /></button></header>
          {settings && (
            <div className="ai-set">
              <p><b>AI (optional, personal use)</b></p>
              <p>Paste your own free Gemini API key from Google AI Studio. It is stored only on this device and sent only to Google. {cfg ? 'A key is saved.' : 'No key saved.'}</p>
              <label htmlFor="ai-key">API key</label>
              <input id="ai-key" type="password" className="field" autoComplete="off" value={keyIn} placeholder={cfg ? 'Saved (type to replace)' : 'Paste key'} onChange={(e) => setKeyIn(e.target.value)} />
              <label htmlFor="ai-model">Model</label>
              <input id="ai-model" className="field" value={modelIn} onChange={(e) => setModelIn(e.target.value)} />
              <div className="ai-chips"><button onClick={saveCfg}>Save</button>{cfg && <button onClick={removeCfg}>Remove key</button>}</div>
            </div>
          )}
          <div className="ai-log" role="log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`ai-msg ${m.from}`}>
                <p>{m.text}</p>
                {m.source && <small>Source: {m.source}</small>}
                {cfg && m.from === 'bot' && m.q && !m.ai && <div className="ai-chips"><button disabled={busy} onClick={() => ask(m.q!, true)}>Ask AI</button></div>}
                {m.followUps && i === msgs.length - 1 && <div className="ai-chips">{m.followUps.map((f) => <button key={f} onClick={() => void ask(f)}>{f}</button>)}</div>}
              </div>
            ))}
            {msgs.length === 1 && <div className="ai-chips">{chips.map((f) => <button key={f} onClick={() => void ask(f)}>{f}</button>)}</div>}
            {busy && <div className="ai-msg bot" role="status">Thinking…</div>}
            <div ref={end} />
          </div>
          <form className="ai-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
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
