// Orbitarium Observatory: the home sky, the first-launch screen and the settings.
import './quest.css';
import { h } from '../ui/dom';
import { L, setLang, type Bi, type Lang } from '../i18n';
import { getState, save, replaceState, defaultState } from '../model/store';
import { go } from '../router';
import { CONSTELLATIONS, MISSIONS, FRAME, LEVEL_NAME } from './content';
import { portrait, skyPic } from './art';

const B = (en: string, de: string): Bi => ({ en, de });
const litMap = (): Record<string, string> => getState().quest?.lit ?? {};

function langRow(rerender: () => void): HTMLElement {
  const cur = getState().settings.lang;
  return h('div', { class: 'seg-choice' }, (['en', 'de'] as Lang[]).map((l) => h('button', {
    class: 'chip', type: 'button', 'aria-pressed': String(cur === l),
    onclick: () => { getState().settings.lang = l; save(); setLang(l); rerender(); },
  }, l === 'en' ? 'English' : 'Deutsch')));
}

export function renderWelcome(root: HTMLElement, rerender: () => void) {
  root.append(h('main', { class: 'ob' },
    skyPic({}),
    h('h1', null, L(FRAME.app)),
    h('p', { class: 'lead' }, L(FRAME.welcome)),
    langRow(rerender),
    h('button', { class: 'btn block', type: 'button', onclick: () => { getState().onboarded = true; save(); go('#/'); } }, L(FRAME.enter))));
}

export function renderHome(root: HTMLElement) {
  const lit = litMap();
  const done = MISSIONS.filter((m) => lit[m.id]).length;
  const open = (id: string) => go('#/mission/' + id);
  root.append(
    h('div', { class: 'topbar' }, h('div', null, h('h1', null, L(FRAME.home)),
      h('p', { class: 'muted' }, done === 0 ? L(FRAME.intro) : L(FRAME.some)))),
    skyPic(lit, { onStar: open }),
    h('p', { class: 'muted small', style: 'margin:8px 0 0' }, L(FRAME.darkNote)));
  for (const c of CONSTELLATIONS) {
    const mine = MISSIONS.filter((m) => m.constellation === c.id);
    root.append(h('section', { class: 'panel q-panel' },
      h('div', { class: 'kicker' }, `${L(LEVEL_NAME[c.level])}${c.ahead ? ' · ' + L(FRAME.ahead) : ''}`),
      h('h2', null, L(c.name)),
      h('p', { class: 'muted', style: 'margin:0' }, L(c.lead)),
      h('div', { class: 'q-list' }, mine.map((m) => h('button', { class: 'q-item' + (lit[m.id] ? ' lit' : ''), type: 'button', 'data-id': m.id, onclick: () => open(m.id) },
        portrait(m.visitor, 48),
        h('span', null, h('strong', null, L(m.question)), h('small', null, L(m.who))),
        h('span', { class: 'q-state' }, lit[m.id] ? L(B('★ lit', '★ leuchtet')) : L({ en: `${m.minutes} min`, de: `${m.minutes} Min.` })))))));
  }
}

export function renderSettings(root: HTMLElement, rerender: () => void) {
  const reset = h('button', { class: 'btn ghost block', type: 'button' }, L(B('Darken the sky again (reset progress)', 'Himmel wieder verdunkeln (Fortschritt zurücksetzen)')));
  let armed = false;
  reset.onclick = () => {
    if (!armed) { armed = true; reset.textContent = L(B('Tap again to reset everything', 'Noch einmal tippen, um alles zurückzusetzen')); return; }
    const lang = getState().settings.lang;
    const fresh = defaultState();
    fresh.onboarded = true; fresh.settings.lang = lang;
    replaceState(fresh);
    go('#/');
  };
  root.append(
    h('div', { class: 'topbar' }, h('h1', null, L(B('Settings', 'Einstellungen')))),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Language', 'Sprache'))), langRow(rerender)),
    h('section', { class: 'panel q-panel' }, h('h3', null, L(B('Progress', 'Fortschritt'))),
      h('p', { class: 'muted', style: 'margin:0' }, L(B('Lit stars are stored on this device only.', 'Leuchtende Sterne werden nur auf diesem Gerät gespeichert.'))), reset));
}
