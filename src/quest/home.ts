// Orbitarium Observatory: the home sky, the first-launch screen and the settings.
import './quest.css';
import { h } from '../ui/dom';
import { L, setLang, type Bi, type Lang } from '../i18n';
import { getState, save, replaceState, defaultState } from '../model/store';
import { go } from '../router';
import { CONSTELLATIONS, MISSIONS, FRAME, LEVEL_NAME, DEFAULT_STAR } from './content';
import { starPic, homeSky } from './art';
import { flickers, fadeOn } from './keep';
import { saveTextFile } from '../platform';
import { today } from '../model/store';

const B = (en: string, de: string): Bi => ({ en, de });
const litMap = (): Record<string, string> => getState().quest?.lit ?? {};

/** The name the learner gave the little star. */
export const starName = (): string => getState().quest?.name?.trim() || DEFAULT_STAR;
/** A line from content.ts with {star} (the star's name) and {n} filled in. */
export const withStar = (line: Bi, n?: number): string => L(line).replace('{star}', starName()).replace('{n}', n !== undefined ? String(n) : '');
function setStarName(name: string) {
  const st = getState();
  st.quest = { ...(st.quest ?? { lit: {} }), name: name.trim().slice(0, 16) || undefined };
  save();
}
const nameInput = (): HTMLInputElement => h('input', {
  class: 'q-name', type: 'text', maxlength: 16, value: starName(), autocomplete: 'off', spellcheck: false,
  'aria-label': L(FRAME.nameLabel), onchange: (e: Event) => setStarName((e.target as HTMLInputElement).value),
});

function langRow(rerender: () => void): HTMLElement {
  const cur = getState().settings.lang;
  return h('div', { class: 'seg-choice' }, (['en', 'de'] as Lang[]).map((l) => h('button', {
    class: 'chip', type: 'button', 'aria-pressed': String(cur === l),
    onclick: () => { getState().settings.lang = l; save(); setLang(l); rerender(); },
  }, l === 'en' ? 'English' : 'Deutsch')));
}

/** The little star next to something it says. */
export const starSays = (text: string, size = 64, mood: Parameters<typeof starPic>[1] = 'curious'): HTMLElement =>
  h('div', { class: 'q-who' }, starPic(size, mood), h('p', { class: 'q-bubble', style: 'flex:1' }, text));

export function renderWelcome(root: HTMLElement, rerender: () => void) {
  const name = nameInput();
  root.append(h('main', { class: 'ob' },
    h('h1', null, L(FRAME.app)),
    langRow(rerender),
    h('div', { class: 'q-hero' }, starPic(132, 'curious')),
    h('p', { class: 'lead' }, L(FRAME.welcome)),
    h('p', { class: 'q-bubble' }, L(FRAME.hello)),
    h('label', { class: 'q-namerow' }, h('span', null, L(FRAME.nameLabel)), name),
    h('button', { class: 'btn block', type: 'button', onclick: () => { setStarName(name.value); getState().onboarded = true; save(); go('#/'); } }, L(FRAME.enter))));
}

export function renderHome(root: HTMLElement) {
  const lit = litMap();
  const done = MISSIONS.filter((m) => lit[m.id]).length;
  const dim = new Set(MISSIONS.filter((m) => flickers(m.id)).map((m) => m.id));
  const open = (id: string) => go((dim.has(id) ? '#/rekindle/' : '#/mission/') + id);
  const says = dim.size === 1 ? L(B('One of our stars is flickering. Two minutes, and it shines again.', 'Einer unserer Sterne flackert. Zwei Minuten, und er leuchtet wieder.'))
    : dim.size > 1 ? L({ en: `${dim.size} of our stars are flickering. Two minutes for each, and they shine again.`, de: `${dim.size} unserer Sterne flackern. Zwei Minuten für jeden, und sie leuchten wieder.` })
      : done === 0 ? L(FRAME.intro) : done === MISSIONS.length ? L(FRAME.all) : done === 1 ? L(FRAME.one) : withStar(FRAME.some, done);
  root.append(
    h('div', { class: 'topbar' }, h('h1', null, L(FRAME.home))),
    starSays(says, 64, done === 0 ? 'curious' : 'happy'),
    h('div', { class: 'q-sky-wrap' }, homeSky(lit, open, dim)),
    h('div', { class: 'sky-legend' },
      h('span', null, h('i', { style: 'background:#ffe2a8' }), L(FRAME.legendLit)),
      h('span', null, h('i', { style: 'background:transparent;box-shadow:inset 0 0 0 1.5px #ffc15e' }), L(FRAME.legendNext)),
      dim.size ? h('span', null, h('i', { style: 'background:#d9bd8a;opacity:.55' }), L(B('flickering: rekindle it', 'flackert: neu entfachen'))) : null),
    h('p', { class: 'muted small', style: 'margin:6px 0 0' }, withStar(FRAME.darkNote)));
  for (const c of CONSTELLATIONS) {
    const mine = MISSIONS.filter((m) => m.constellation === c.id);
    root.append(h('section', { class: 'panel q-panel' },
      h('div', { class: 'kicker' }, L(LEVEL_NAME[c.level])),
      h('h2', null, L(c.name)),
      h('p', { class: 'muted', style: 'margin:0' }, L(c.lead)),
      h('div', { class: 'q-list' }, mine.map((m) => h('button', { class: 'q-item' + (lit[m.id] ? ' lit' : '') + (dim.has(m.id) ? ' dim' : ''), type: 'button', 'data-id': m.id, onclick: () => open(m.id) },
        h('span', { class: 'q-dot', 'aria-hidden': 'true' }, lit[m.id] ? '★' : '☆'),
        h('span', null, h('strong', null, L(m.question)), h('small', null, L(m.engine))),
        h('span', { class: 'q-state' }, dim.has(m.id) ? L(B('flickers', 'flackert')) : lit[m.id] ? L(B('lit', 'leuchtet')) : L({ en: `${m.minutes} min`, de: `${m.minutes} Min.` })))))));
  }
}

/** Save the sky (lit stars, rekindlings, the star's name) as a file, and load one again. Loading never darkens a
 *  star: the file and the device are merged, each star keeping its earliest lighting and its latest rekindling. */
function skyFile(rerender: () => void): HTMLElement[] {
  const msg = h('p', { class: 'muted small', role: 'status', style: 'margin:0' });
  const input = h('input', { type: 'file', accept: '.json,application/json,text/plain', style: 'display:none' }) as HTMLInputElement;
  const load = (text: string) => {
    try {
      const f = JSON.parse(text) as { app?: string; lit?: Record<string, string>; kept?: Record<string, { last: string; n: number }>; name?: string };
      const day = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
      if (f.app !== 'orbitarium-observatory' || typeof f.lit !== 'object' || !f.lit) throw new Error('not a sky');
      const st = getState(), q = st.quest ?? { lit: {} }, lit = { ...q.lit }, kept = { ...(q.kept ?? {}) };
      let n = 0;
      for (const m of MISSIONS) {
        const d = f.lit[m.id];
        if (!day(d)) continue;
        if (!lit[m.id]) n++;
        lit[m.id] = lit[m.id] && lit[m.id] < d ? lit[m.id] : d;
        const k = f.kept?.[m.id];
        if (k && day(k.last) && Number.isInteger(k.n) && k.n >= 0 && (!kept[m.id] || kept[m.id].last < k.last)) kept[m.id] = { last: k.last, n: Math.min(k.n, 5) };
      }
      st.quest = { ...q, lit, kept, name: q.name ?? (typeof f.name === 'string' ? f.name.slice(0, 16) : undefined) };
      save(); rerender();
      window.setTimeout(() => { const el = document.querySelector('.q-filemsg'); if (el) el.textContent = L({ en: `Loaded: ${n} new star${n === 1 ? '' : 's'} lit.`, de: `Geladen: ${n} ${n === 1 ? 'neuer Stern leuchtet' : 'neue Sterne leuchten'}.` }); }, 0);
    } catch { msg.textContent = L(B('This file is not a saved sky.', 'Diese Datei ist kein gespeicherter Himmel.')); }
  };
  input.addEventListener('change', async () => { const file = input.files?.[0]; if (file) load(await file.text()); input.value = ''; });
  msg.classList.add('q-filemsg');
  const out = () => { const q = getState().quest; void saveTextFile(`observatory-sky-${today()}.json`, JSON.stringify({ app: 'orbitarium-observatory', version: 1, saved: today(), name: q?.name, lit: q?.lit ?? {}, kept: q?.kept ?? {}, fade: q?.fade }, null, 1)); };
  return [h('button', { class: 'btn block', type: 'button', 'data-act': 'save-sky', onclick: out }, L(B('Save my sky as a file', 'Meinen Himmel als Datei sichern'))),
    h('button', { class: 'btn ghost block', type: 'button', 'data-act': 'load-sky', onclick: () => input.click() }, L(B('Load a sky from a file', 'Einen Himmel aus einer Datei laden'))), input, msg];
}

export function renderSettings(root: HTMLElement, rerender: () => void) {
  const reset = h('button', { class: 'btn ghost block', type: 'button' }, L(B('Darken the sky again (reset progress)', 'Himmel wieder verdunkeln (Fortschritt zurücksetzen)')));
  let armed = false;
  reset.onclick = () => {
    if (!armed) { armed = true; reset.textContent = L(B('Tap again to reset everything', 'Noch einmal tippen, um alles zurückzusetzen')); return; }
    const lang = getState().settings.lang, name = getState().quest?.name;
    const fresh = defaultState();
    fresh.onboarded = true; fresh.settings.lang = lang; fresh.quest = { lit: {}, name, fade: getState().quest?.fade };
    replaceState(fresh);
    go('#/');
  };
  root.append(
    h('div', { class: 'topbar' }, h('h1', null, L(B('Settings', 'Einstellungen')))),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Language', 'Sprache'))), langRow(rerender)),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Your star', 'Dein Stern'))),
      h('label', { class: 'q-namerow' }, h('span', null, L(FRAME.nameLabel)), nameInput())),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Fading stars', 'Verblassende Sterne'))),
      h('p', { class: 'muted', style: 'margin:0' }, L(B('After a while a lit star begins to flicker. Two minutes of questions rekindle it, and each time it shines longer: first for 3 days, then 7, 16, 35, 80 and 180.',
        'Nach einer Weile beginnt ein leuchtender Stern zu flackern. Zwei Minuten Fragen entfachen ihn neu, und jedes Mal leuchtet er länger: erst 3 Tage, dann 7, 16, 35, 80 und 180.'))),
      h('div', { class: 'seg-choice' }, [true, false].map((on) => h('button', { class: 'chip', type: 'button', 'data-fade': String(on), 'aria-pressed': String(fadeOn() === on),
        onclick: () => { const st = getState(); st.quest = { ...(st.quest ?? { lit: {} }), fade: on }; save(); rerender(); } }, L(on ? B('Stars fade', 'Sterne verblassen') : B('Stars stay lit', 'Sterne bleiben hell')))))),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Progress', 'Fortschritt'))),
      h('p', { class: 'muted', style: 'margin:0' }, L(B('Lit stars are stored on this device only. A file keeps them safe and carries them to another device.', 'Leuchtende Sterne werden nur auf diesem Gerät gespeichert. Eine Datei sichert sie und bringt sie auf ein anderes Gerät.'))),
      ...skyFile(rerender), reset));
}
