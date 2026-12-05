// Orbitarium Observatory: the home sky, the first-launch screen and the settings.
import './quest.css';
import { h } from '../ui/dom';
import { L, setLang, type Bi, type Lang } from '../i18n';
import { getState, save, replaceState, defaultState } from '../model/store';
import { go } from '../router';
import { CONSTELLATIONS, MISSIONS, FRAME, LEVEL_NAME, DEFAULT_STAR } from './content';
import { starPic, homeSky } from './art';

const B = (en: string, de: string): Bi => ({ en, de });
const litMap = (): Record<string, string> => getState().quest?.lit ?? {};

/** The name the learner gave the little star. */
export const starName = (): string => getState().quest?.name?.trim() || DEFAULT_STAR;
/** A line from content.ts with {star} (the star's name) and {n} filled in. */
export const withStar = (line: Bi, n?: number): string => L(line).replace('{star}', starName()).replace('{n}', n !== undefined ? String(n) : '');
function setStarName(name: string) {
  const st = getState();
  st.quest = { lit: st.quest?.lit ?? {}, name: name.trim().slice(0, 16) || undefined };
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
  const open = (id: string) => go('#/mission/' + id);
  const says = done === 0 ? L(FRAME.intro) : done === MISSIONS.length ? L(FRAME.all) : done === 1 ? L(FRAME.one) : withStar(FRAME.some, done);
  root.append(
    h('div', { class: 'topbar' }, h('h1', null, L(FRAME.home))),
    starSays(says, 64, done === 0 ? 'curious' : 'happy'),
    h('div', { class: 'q-sky-wrap' }, homeSky(lit, open)),
    h('div', { class: 'sky-legend' },
      h('span', null, h('i', { style: 'background:#ffe2a8' }), L(FRAME.legendLit)),
      h('span', null, h('i', { style: 'background:transparent;box-shadow:inset 0 0 0 1.5px #ffc15e' }), L(FRAME.legendNext))),
    h('p', { class: 'muted small', style: 'margin:6px 0 0' }, withStar(FRAME.darkNote)));
  for (const c of CONSTELLATIONS) {
    const mine = MISSIONS.filter((m) => m.constellation === c.id);
    root.append(h('section', { class: 'panel q-panel' },
      h('div', { class: 'kicker' }, L(LEVEL_NAME[c.level])),
      h('h2', null, L(c.name)),
      h('p', { class: 'muted', style: 'margin:0' }, L(c.lead)),
      h('div', { class: 'q-list' }, mine.map((m) => h('button', { class: 'q-item' + (lit[m.id] ? ' lit' : ''), type: 'button', 'data-id': m.id, onclick: () => open(m.id) },
        h('span', { class: 'q-dot', 'aria-hidden': 'true' }, lit[m.id] ? '★' : '☆'),
        h('span', null, h('strong', null, L(m.question)), h('small', null, L(m.engine))),
        h('span', { class: 'q-state' }, lit[m.id] ? L(B('lit', 'leuchtet')) : L({ en: `${m.minutes} min`, de: `${m.minutes} Min.` })))))));
  }
}

export function renderSettings(root: HTMLElement, rerender: () => void) {
  const reset = h('button', { class: 'btn ghost block', type: 'button' }, L(B('Darken the sky again (reset progress)', 'Himmel wieder verdunkeln (Fortschritt zurücksetzen)')));
  let armed = false;
  reset.onclick = () => {
    if (!armed) { armed = true; reset.textContent = L(B('Tap again to reset everything', 'Noch einmal tippen, um alles zurückzusetzen')); return; }
    const lang = getState().settings.lang, name = getState().quest?.name;
    const fresh = defaultState();
    fresh.onboarded = true; fresh.settings.lang = lang; fresh.quest = { lit: {}, name };
    replaceState(fresh);
    go('#/');
  };
  root.append(
    h('div', { class: 'topbar' }, h('h1', null, L(B('Settings', 'Einstellungen')))),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Language', 'Sprache'))), langRow(rerender)),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Your star', 'Dein Stern'))),
      h('label', { class: 'q-namerow' }, h('span', null, L(FRAME.nameLabel)), nameInput())),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Progress', 'Fortschritt'))),
      h('p', { class: 'muted', style: 'margin:0' }, L(B('Lit stars are stored on this device only.', 'Leuchtende Sterne werden nur auf diesem Gerät gespeichert.'))), reset));
}
