// Mission text on screen: **bold**, {{formulas}} and, underlined with dots, the terms introduced earlier (terms.ts).
// Tapping a term opens a small card with the sentence it was introduced in.
import { h, chem } from '../ui/dom';
import { L, getLang, type Bi } from '../i18n';
import { splitTerms, termTitle, type Term } from './terms';

let card: HTMLElement | null = null;
const close = () => { card?.remove(); card = null; document.removeEventListener('click', close); window.removeEventListener('scroll', close); };
function open(term: Term, anchor: HTMLElement) {
  close();
  const c = card = h('div', { class: 'term-card q-term-card', role: 'dialog', 'aria-label': term.term },
    h('div', { class: 'term-card-names' }, term.term),
    h('p', null, qtext(term.def, 0)),
    h('p', { class: 'term-card-unit' }, L({ en: `From the mission “${L(termTitle(term))}”`, de: `Aus der Mission „${L(termTitle(term))}“` })),
    h('button', { class: 'btn ghost small', type: 'button', onclick: close }, L({ en: 'Close', de: 'Schließen' })));
  c.addEventListener('click', (e) => e.stopPropagation());
  document.body.appendChild(c);
  const r = anchor.getBoundingClientRect(), w = Math.min(330, window.innerWidth - 32);
  c.style.width = w + 'px';
  c.style.left = Math.max(16, Math.min(window.innerWidth - w - 16, r.left + r.width / 2 - w / 2)) + 'px';
  const below = r.bottom + 8;
  c.style.top = (below + c.offsetHeight > window.innerHeight - 8 ? Math.max(8, r.top - c.offsetHeight - 8) : below) + 'px';
  setTimeout(() => { document.addEventListener('click', close); window.addEventListener('scroll', close, { passive: true }); }, 0);
}

/** Text with markup. `pos` is the place of the text in the course (terms.ts, posOf): terms introduced before it
 *  become tappable, each once per text; 0 switches the terms off. */
export function qtext(text: Bi | string, pos: number): DocumentFragment {
  const str = L(text), frag = document.createDocumentFragment(), used = new Set<string>();
  const plain = (t: string) => {
    if (!pos) { frag.appendChild(document.createTextNode(t)); return; }
    for (const piece of splitTerms(t, getLang(), pos)) {
      if (typeof piece === 'string' || used.has(piece.term.term)) { frag.appendChild(document.createTextNode(typeof piece === 'string' ? piece : piece.shown)); continue; }
      used.add(piece.term.term);
      const b = h('button', { class: 'term q-term', type: 'button' }, h('span', { class: 'term-main' }, piece.shown));
      b.addEventListener('click', (e) => { e.stopPropagation(); open(piece.term, b); });
      frag.appendChild(b);
    }
  };
  const re = /\{\{([^}]+)\}\}|\*\*([^*]+)\*\*/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(str))) {
    if (m.index > last) plain(str.slice(last, m.index));
    frag.appendChild(m[1] ? chem(m[1]) : h('strong', null, m[2]));
    last = m.index + m[0].length;
  }
  if (last < str.length) plain(str.slice(last));
  return frag;
}
export const closeTermCard = close;
