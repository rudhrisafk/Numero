import { useState } from 'react';
import { t } from '../i18n';
import { Bookmark, Trash2 } from 'lucide-react';
import { deleteProfile, listProfiles, saveProfile, type ProfileKind } from '../profiles';

interface Props<T> { kind: ProfileKind; value: T; nameOf: (v: T) => string; onLoad: (v: T) => void; idPrefix: string }

export default function ProfileBar<T>({ kind, value, nameOf, onLoad, idPrefix }: Props<T>) {
  const [list, setList] = useState(() => listProfiles<T>(kind));
  const [msg, setMsg] = useState('');
  const refresh = () => setList(listProfiles<T>(kind));
  const save = () => {
    const name = nameOf(value).trim();
    if (!name) { setMsg('Enter a name first, then save.'); return; }
    setMsg(saveProfile(kind, name, value) ? `Saved ${name}.` : 'Could not save on this device.');
    refresh();
  };
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-hair bg-surface px-3 py-2" role="group" aria-label="Saved profiles">
      <Bookmark aria-hidden className="size-4 text-muted" />
      <label htmlFor={`${idPrefix}-pick`} className="sr-only">Load a saved profile</label>
      <select id={`${idPrefix}-pick`} className="field !w-auto !min-h-10 !text-sm" value="" onChange={(e) => { const p = list.find((x) => x.id === e.target.value); if (p) { onLoad(p.value); setMsg(`Loaded ${p.name}.`); } }}>
        <option value="">{list.length ? t('Load saved profile') : t('No saved profiles')}</option>
        {list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button type="button" className="btn !w-auto !min-h-10 !px-3 !text-sm" onClick={save}>{t('Save this profile')}</button>
      {list.length > 0 && (
        <button type="button" className="btn !w-auto !min-h-10 !px-3 !text-sm" aria-label="Delete a saved profile" onClick={() => {
          const sel = document.getElementById(`${idPrefix}-pick`) as HTMLSelectElement | null;
          const first = list.find((x) => x.name === nameOf(value).trim()) ?? null;
          if (first) { deleteProfile(kind, first.id); setMsg(`Deleted ${first.name}.`); refresh(); } else { setMsg('Type the saved name in the Name field, then press delete.'); sel?.focus(); }
        }}><Trash2 aria-hidden className="size-4" />{t('Delete')}</button>
      )}
      <span role="status" className="text-xs text-muted">{msg}</span>
    </div>
  );
}
