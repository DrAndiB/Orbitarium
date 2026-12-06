// Fading stars. A lit star keeps its light for a while and then starts to flicker; two minutes of questions
// rekindle it (rekindle.ts). Each rekindling without a slip lets it shine longer: 3, 7, 16, 35, 80, 180 days.
// Playing the mission again also counts. The learner can switch fading off in the settings.
import { getState, save, today } from '../model/store';

export const STEPS = [3, 7, 16, 35, 80, 180];
const days = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
const quest = () => getState().quest;
export const fadeOn = () => quest()?.fade !== false;
/** Days until this star starts to flicker (0 or less: it flickers now); null if it is not lit. */
export function daysLeft(id: string): number | null {
  const q = quest(), lit = q?.lit?.[id];
  if (!lit) return null;
  const k = q?.kept?.[id] ?? { last: lit, n: 0 };
  return STEPS[Math.min(k.n, STEPS.length - 1)] - days(k.last, today());
}
export const flickers = (id: string) => fadeOn() && (daysLeft(id) ?? 1) <= 0;
/** Mark a star as freshly lit: after a rekindling (`clean`: without a slip, so it lasts longer) or a replay. */
export function keep(id: string, clean: boolean | null) {
  const st = getState(), q = st.quest;
  if (!q?.lit?.[id]) return;
  const n = q.kept?.[id]?.n ?? 0;
  st.quest = { ...q, kept: { ...(q.kept ?? {}), [id]: { last: today(), n: clean ? Math.min(n + 1, STEPS.length - 1) : n } } };
  save();
}
