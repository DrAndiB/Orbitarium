// Rekindling a flickering star: two minutes, one to three questions made from the mission's own texts. First the
// mission's question with three logbook entries to choose from, then up to two sentences in which a term the
// mission introduced is missing. Nothing is typed. The star shines again whatever the answers; without a slip it
// shines longer than last time (keep.ts).
import './quest.css';
import { h, clear } from '../ui/dom';
import { L, getLang, type Bi } from '../i18n';
import { getState } from '../model/store';
import { go } from '../router';
import { MISSIONS, missionById } from './content';
import { glossary, type Term } from './terms';
import { qtext } from './termsUI';
import { keep } from './keep';
import { starPic, skyPic } from './art';
import { starSays } from './home';

const B = (en: string, de: string): Bi => ({ en, de });
const T = {
  kicker: B('Rekindle · about two minutes', 'Neu entfachen · etwa zwei Minuten'),
  intro: B('This star is flickering. Help me remember what we found.', 'Dieser Stern flackert. Hilf mir, mich zu erinnern, was wir herausgefunden haben.'),
  asked: B('We asked:', 'Wir haben gefragt:'), found: B('What did we find out?', 'Was haben wir herausgefunden?'),
  word: B('Which word is missing?', 'Welches Wort fehlt?'),
  yes: B('Yes.', 'Ja.'), no: B('Not quite. The right one is marked.', 'Nicht ganz. Das Richtige ist markiert.'),
  next: B('Next', 'Weiter'), finish: B('Rekindle the star', 'Stern neu entfachen'),
  clean: B('It shines again, and this time for longer.', 'Er leuchtet wieder, und diesmal länger.'),
  slip: B('It shines again. Shall we play the mission once more some time?', 'Er leuchtet wieder. Wollen wir die Mission bei Gelegenheit noch einmal spielen?'),
  replay: B('Play the mission again', 'Mission noch einmal spielen'), back: B('Back to the sky', 'Zurück zum Himmel'),
};
interface Item { prompt: () => Node[]; options: { node: () => Node; right: boolean }[]; }

export function renderRekindle(root: HTMLElement, id: string) {
  const M = missionById(id), q = getState().quest;
  if (!M || !q?.lit?.[id]) { go('#/'); return; }
  const round = q.kept?.[id]?.n ?? 0;
  let seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7 + round) >>> 0;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const shuffle = <X>(a: X[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const mates = shuffle(MISSIONS.filter((m) => m.constellation === M.constellation && m.id !== M.id));
  const items: Item[] = [{
    prompt: () => [h('p', { class: 'muted', style: 'margin:0' }, L(T.asked)), h('h2', null, L(M.question)), h('p', { style: 'margin:0' }, L(T.found))],
    options: shuffle([M, ...mates.slice(0, 2)].map((m) => ({ node: () => qtext(m.log, 0), right: m === M }))),
  }];
  const all = glossary(getLang()).terms, own = all.filter((t) => t.mission === M.id), near = all.filter((t) => t.mission !== M.id && missionById(t.mission)?.constellation === M.constellation);
  const pick = own.length > 2 ? [own[round % own.length], own[(round + 1) % own.length]] : own;
  for (const t of pick) {
    // wrong choices come from this mission, then its constellation, then earlier missions: never a word from further on
    const earlier = all.filter((o) => o.pos < MISSIONS.indexOf(M) * 10);
    const others = [...shuffle(own), ...shuffle(near), ...shuffle(earlier), ...all].filter((o, i, a) => o !== t && !t.def.includes(`**${o.term}**`) && a.indexOf(o) === i).slice(0, 2);
    items.push({
      prompt: () => [h('p', { class: 'muted', style: 'margin:0' }, L(T.word)), h('p', { class: 'q-cloze' }, qtext(t.def.replace(`**${t.term}**`, '＿＿＿'), 0))],
      options: shuffle([t, ...others].map((o: Term) => ({ node: () => document.createTextNode(o.term), right: o === t }))),
    });
  }

  const top = h('div', { class: 'q-top' }, h('button', { class: 'link-btn', type: 'button', onclick: () => go('#/') }, L(B('‹ Sky', '‹ Himmel'))));
  const body = h('div', { class: 'q-visit' });
  root.append(top, body);
  let at = 0, slips = 0;
  const ask = () => {
    clear(body);
    const it = items[at], box = h('div', { class: 'q-options' });
    let done = false;
    const after = h('div', { class: 'q-game' });
    it.options.forEach((o) => {
      const btn = h('button', { class: 'q-opt', type: 'button', 'data-right': String(o.right) }, o.node());
      btn.onclick = () => {
        if (done) return;
        done = true; if (!o.right) slips++;
        box.querySelectorAll('.q-opt').forEach((b) => { b.classList.add((b as HTMLElement).dataset.right === 'true' ? 'right' : 'off'); (b as HTMLButtonElement).disabled = true; });
        if (!o.right) btn.classList.add('wrong');
        after.append(h('p', { class: 'q-note ' + (o.right ? 'ok' : 'miss'), role: 'status' }, L(o.right ? T.yes : T.no)),
          h('button', { class: 'btn block', type: 'button', onclick: () => { at++; if (at < items.length) ask(); else end(); window.scrollTo(0, 0); } }, L(at < items.length - 1 ? T.next : T.finish)));
        after.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      box.append(btn);
    });
    body.append(h('p', { class: 'q-beat' }, `${L(T.kicker)} · ${at + 1}/${items.length}`), ...(at === 0 ? [starSays(L(T.intro), 56, 'thinking')] : []),
      h('div', { class: 'q-ask' }, ...it.prompt()), box, after);
  };
  const end = () => {
    clear(body);
    keep(M.id, slips === 0);
    body.append(h('p', { class: 'q-beat' }, L(M.title)),
      skyPic(getState().quest!.lit, { ignite: M.id, only: M.constellation }),
      h('div', { class: 'q-who' }, starPic(64, 'happy'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(slips ? T.slip : T.clean))),
      h('div', { class: 'q-log' }, h('small', null, L(M.question)), qtext(M.log, 0)),
      h('button', { class: 'btn block', type: 'button', onclick: () => go('#/') }, L(T.back)));
    if (slips) body.append(h('button', { class: 'btn ghost block', type: 'button', onclick: () => go('#/mission/' + M.id) }, L(T.replay)));
  };
  ask();
}
