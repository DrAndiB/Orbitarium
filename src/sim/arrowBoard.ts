// The arrow board (unit 41): a flat drawing of one reaction step, OH⁻ + CH₃Br → CH₃OH + Br⁻, on which curved arrows
// appear one at a time. A curved arrow shows an electron pair moving. Lone pairs are purple dots, arrows amber.
import { h, s as svg } from '../ui/dom';
import { L } from '../i18n';

export class ArrowBoard {
  readonly el: HTMLElement;
  private pic = h('div', { class: 'arrow-pic' });
  private step = 0;
  constructor() {
    this.el = h('div', { class: 'workbench acid' }, this.pic, h('p', { class: 'muted small', style: 'margin:0' }, L({ en: 'A flat drawing. Purple dots: electron pairs that belong to one atom alone (lone pairs). A line: an electron pair shared by two atoms.', de: 'Eine flache Zeichnung. Violette Punkte: Elektronenpaare, die nur zu einem Atom gehören (freie Elektronenpaare). Ein Strich: ein Elektronenpaar, das sich zwei Atome teilen.' })));
    this.show(0);
  }
  /** 0 the two particles · 1 with partial charges · 2 first arrow · 3 second arrow · 4 the products */
  show(step: number) {
    this.step = step;
    const g = svg('svg', { viewBox: '0 0 340 150', class: 'arrow-svg', role: 'img', 'aria-label': L({ en: 'Hydroxide ion and bromomethane', de: 'Hydroxid-Ion und Brommethan' }) });
    const text = (x: number, y: number, t: string, cls = 'atom') => g.appendChild(svg('text', { x, y, class: cls, 'text-anchor': 'middle' }, t));
    const pair = (x: number, y: number, flat: boolean) => { for (const d of [-3.5, 3.5]) g.appendChild(svg('circle', { cx: x + (flat ? d : 0), cy: y + (flat ? 0 : d), r: 2.3, class: 'lone' })); };
    const bond = (x1: number, x2: number, y = 80) => g.appendChild(svg('line', { x1, x2, y1: y, y2: y, class: 'bond' }));
    const arrow = (d: string) => g.appendChild(svg('path', { d, class: 'flow', 'marker-end': 'url(#arrow-head)' }));
    const defs = svg('defs', null); const mk = svg('marker', { id: 'arrow-head', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
    mk.appendChild(svg('path', { d: 'M0,0 L10,5 L0,10 z', class: 'head' })); defs.appendChild(mk); g.appendChild(defs);
    if (step < 4) {
      text(46, 86, 'H'); bond(56, 74); text(86, 86, 'O'); text(100, 70, '−', 'sign');
      pair(86, 62, true); pair(86, 100, true); pair(104, 80, false);
      text(190, 86, 'C'); text(170, 62, 'H'); text(170, 114, 'H'); text(190, 124, 'H');
      g.appendChild(svg('line', { x1: 183, y1: 74, x2: 175, y2: 66, class: 'bond' })); g.appendChild(svg('line', { x1: 183, y1: 90, x2: 175, y2: 102, class: 'bond' })); g.appendChild(svg('line', { x1: 190, y1: 92, x2: 190, y2: 108, class: 'bond' }));
      bond(202, 248); text(266, 86, 'Br'); pair(266, 62, true); pair(266, 100, true); pair(288, 80, false);
      if (step >= 1) { text(196, 56, 'δ+', 'delta pos'); text(270, 46, 'δ−', 'delta neg'); }
      if (step >= 2) arrow('M108,76 C130,40 160,44 182,70');
      if (step >= 3) arrow('M224,76 C232,48 252,44 262,54');
    } else {
      text(60, 86, 'H'); bond(70, 88); text(100, 86, 'O'); pair(100, 62, true); pair(100, 100, true); bond(112, 148);
      text(160, 86, 'C'); text(160, 52, 'H'); text(182, 110, 'H'); text(160, 124, 'H');
      g.appendChild(svg('line', { x1: 160, y1: 74, x2: 160, y2: 58, class: 'bond' })); g.appendChild(svg('line', { x1: 168, y1: 90, x2: 176, y2: 100, class: 'bond' })); g.appendChild(svg('line', { x1: 160, y1: 92, x2: 160, y2: 108, class: 'bond' }));
      text(214, 86, '+', 'plus'); text(270, 86, 'Br'); text(288, 70, '−', 'sign'); pair(270, 62, true); pair(270, 100, true); pair(250, 80, false); pair(292, 84, false);
    }
    this.pic.replaceChildren(g);
  }
  get shown() { return this.step; }
  dispose() { /* nothing to stop */ }
}
