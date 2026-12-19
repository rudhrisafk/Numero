import { useState } from 'react';
import { t } from '../i18n';
import { Share2 } from 'lucide-react';
import { shareCard, type CardData } from '../share';

export default function ShareButton({ card, file }: { card: () => CardData; file: string }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setMsg('');
    try { setMsg(await shareCard(card(), file)); } catch { setMsg('Could not share the image on this device.'); }
    setBusy(false);
  };
  return (
    <span className="inline-flex flex-col gap-1">
      <button className="btn btn-glass" disabled={busy} onClick={go}><Share2 aria-hidden className="size-4" />{t('Share card')}</button>
      <span role="status" className="text-xs text-muted">{msg}</span>
    </span>
  );
}
