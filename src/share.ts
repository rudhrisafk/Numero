import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface CardData { eyebrow: string; title: string; big: string; bigLabel: string; lines: [string, string][]; footer: string }

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of text.split(/\s+/)) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur);
  return out;
}

/** Draws a 1080x1350 share image. */
export function drawCard(d: CardData): HTMLCanvasElement {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0B2F2A'); g.addColorStop(1, '#14463E');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(233,196,106,.55)'; x.lineWidth = 4; x.strokeRect(36, 36, W - 72, H - 72);
  x.strokeStyle = 'rgba(233,196,106,.25)'; x.lineWidth = 2; x.strokeRect(54, 54, W - 108, H - 108);
  x.textAlign = 'center'; x.fillStyle = '#E9C46A';
  x.font = '700 34px system-ui, sans-serif'; x.fillText(d.eyebrow.toUpperCase(), W / 2, 150);
  x.fillStyle = '#FFFFFF'; x.font = '800 70px system-ui, sans-serif';
  const tl = wrap(x, d.title, W - 220).slice(0, 2); tl.forEach((l, i) => x.fillText(l, W / 2, 260 + i * 80));
  const by = 330 + (tl.length - 1) * 80 + 190;
  x.fillStyle = '#E9C46A'; x.font = '800 230px system-ui, sans-serif'; x.fillText(d.big, W / 2, by);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 38px system-ui, sans-serif'; x.fillText(d.bigLabel, W / 2, by + 62);
  let y = by + 150;
  x.textAlign = 'left';
  for (const [k, v] of d.lines.slice(0, 6)) {
    x.fillStyle = 'rgba(233,196,106,.9)'; x.font = '700 32px system-ui, sans-serif'; x.fillText(k, 120, y);
    x.fillStyle = '#FFFFFF'; x.font = '600 36px system-ui, sans-serif'; x.textAlign = 'right'; x.fillText(v, W - 120, y); x.textAlign = 'left';
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 2; x.beginPath(); x.moveTo(120, y + 24); x.lineTo(W - 120, y + 24); x.stroke();
    y += 84;
  }
  x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.65)'; x.font = '600 30px system-ui, sans-serif'; x.fillText(d.footer, W / 2, H - 100);
  return c;
}

const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not create image'))), 'image/png'));
const toBase64 = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(r.error); r.readAsDataURL(b); });

/** Shares through the Android sheet, the Web Share API, or a download, whichever works. Returns a short status. */
export async function shareCard(d: CardData, fileName: string): Promise<string> {
  const blob = await toBlob(drawCard(d));
  const safe = fileName.replace(/[^A-Za-z0-9._-]+/g, '-');
  if (Capacitor.isNativePlatform()) {
    const w = await Filesystem.writeFile({ path: safe, data: await toBase64(blob), directory: Directory.Cache });
    await Share.share({ title: d.title, files: [w.uri] });
    return 'Opened the share sheet.';
  }
  const file = new File([blob], safe, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (x: unknown) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: d.title }); return 'Shared.'; } catch (e) { if ((e as Error).name === 'AbortError') return ''; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = safe; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'Image downloaded.';
}
