/* Saved profiles live in their own key, separate from the fresh-start session state. */
export type ProfileKind = 'birth' | 'numero';
export interface Profile<T> { id: string; name: string; value: T; saved: number }
const KEY = 'km-profiles:v1';

function readAll(): Record<string, Profile<unknown>[]> {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export function listProfiles<T>(kind: ProfileKind): Profile<T>[] {
  const l = readAll()[kind];
  return Array.isArray(l) ? (l as Profile<T>[]) : [];
}
function writeAll(all: Record<string, Profile<unknown>[]>): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
}
/** Saves (or replaces a profile with the same name). Returns false if storage is unavailable. */
export function saveProfile<T>(kind: ProfileKind, name: string, value: T): boolean {
  const all = readAll();
  const list = (Array.isArray(all[kind]) ? all[kind] : []).filter((p) => p.name.trim().toLowerCase() !== name.trim().toLowerCase());
  list.unshift({ id: Date.now().toString(36), name: name.trim(), value, saved: Date.now() });
  all[kind] = list.slice(0, 30);
  return writeAll(all);
}
export function deleteProfile(kind: ProfileKind, id: string): boolean {
  const all = readAll();
  all[kind] = (Array.isArray(all[kind]) ? all[kind] : []).filter((p) => p.id !== id);
  return writeAll(all);
}
