// A unit player built from UnitContent: the same seven steps as units 0 and 6, with the engine supplied by
// the unit. Each unit file (u01.ts … u05.ts) says which engine to use and how engine events tick its tasks.
import { h, rich, chem } from '../ui/dom';
import { L, t, type Bi } from '../i18n';
import type { UnitContent, Show, DataTable } from '../content/unitTypes';
import { pickWarmup, confidentToday } from '../model/learner';
import { itemRun, renderItem } from '../ui/questions';
import { explainStep, wrapStep, taskList, extraExample, deeperPanel } from '../ui/steps';
import type { StepCtx, UnitPlayer } from './types';
import { ideaSection } from '../ui/pictures';

/** An engine as a unit sees it: an element to place, and a way to show a reveal. */
export interface Engine { el: HTMLElement; show(s: Show): void; }

export interface UnitEngine {
  /** The full engine for the explore step. `mark` ticks a task; it returns true the first time. */
  explore(ctx: StepCtx, mark: (id: string) => boolean): Engine;
  /** A compact engine for reveals and worked examples. `shows` lists everything it will be asked to show. */
  compact(ctx: StepCtx, shows: Show[]): Engine;
}

// German: decimal commas, and a raised dot for "times" before a power of ten (6 · 10⁷).
const decimal = (v: string) => L({ en: v, de: v.replace(/(\d)\.(\d)/g, '$1,$2').replace(/ × 10/g, ' · 10') });
const cell = (c: string | Bi, numeric: boolean) => (typeof c === 'string' ? (numeric ? decimal(c) : rich(c)) : rich(c));

function dataTable(d: DataTable): HTMLElement {
  const num = new Set(d.numeric ?? []);
  return h('div', { class: 'data-card' },
    d.caption ? h('p', { class: 'muted small', style: 'margin:0 0 8px' }, rich(d.caption)) : null,
    h('table', { class: 'data-table' },
      h('thead', null, h('tr', null, d.head.map((x, i) => h('th', num.has(i) ? { style: 'text-align:right' } : null, rich(x))))),
      h('tbody', null, d.rows.map((r) => h('tr', { class: r.mystery ? 'mystery' : '' }, r.cells.map((c, i) => h('td', num.has(i) ? { class: 'num' } : null, cell(c, num.has(i)))))))));
}

export function makeUnit(U: UnitContent, engine: UnitEngine): UnitPlayer {
  // ---------- 1. warm-up ----------
  const warmup = (body: HTMLElement, enable: () => void) => {
    const items = pickWarmup(undefined, U.n);
    body.append(h('p', { class: 'lead' }, rich(U.lead)));
    if (!items.length) {
      body.append(h('p', { class: 'muted' }, L({ en: 'Nothing to review yet: this is where your review questions will appear once you have done other units.', de: 'Noch nichts zu wiederholen: Hier erscheinen deine Wiederholungsfragen, sobald du andere Einheiten gemacht hast.' })));
      enable();
      return;
    }
    const intro = h('p', { class: 'muted' }, t('warmupIntro'));
    body.append(intro);
    body.append(itemRun(items, (results) => {
      // the run clears itself when it is finished: say so, instead of leaving its introduction standing alone
      const right = results.filter((r) => r.correct).length;
      intro.replaceWith(h('p', { class: 'lead' }, L({ en: `Warm-up done: ${right} of ${results.length} right. On to the new unit.`, de: `Aufwärmen geschafft: ${right} von ${results.length} richtig. Weiter zur neuen Einheit.` })));
      enable();
    }, { showUnit: true, review: true }));
  };

  // ---------- 2. puzzle ----------
  const puzzle = (body: HTMLElement, enable: () => void) => {
    const P = U.puzzle;
    body.append(h('h2', null, rich(P.title)), h('p', null, rich(P.lead)), dataTable(P.data), h('p', { class: 'lead' }, rich(P.clash)));
    body.append(renderItem(P.question, () => {
      if (U.idea) body.append(ideaSection(U.idea));
      body.append(h('p', { class: 'muted' }, rich(P.after)));
      enable();
    }));
  };

  // ---------- 3. explore ----------
  const explore = (body: HTMLElement, enable: () => void, ctx: StepCtx) => {
    const E = U.explore;
    const note = h('div');
    const checkBox = h('div');
    const tasks = taskList(E.tasks, () => { checkBox.append(renderItem(E.check, () => enable())); });
    const mark = (id: string) => {
      if (!tasks.mark(id)) return false;
      const n = E.notes?.[id];
      if (n) note.replaceChildren(h('p', { class: 'muted small' }, rich(n)));
      return true;
    };
    if (E.guided === false) {
      const eng = engine.explore(ctx, mark);
      body.append(h('h2', null, rich(E.title)), h('p', { class: 'muted' }, rich(E.intro)), eng.el,
        h('div', { class: 'panel' }, h('h3', { style: 'margin-bottom:6px' }, L({ en: 'Things to try', de: 'Zum Ausprobieren' })), tasks.el, note),
        checkBox);
      return;
    }
    // Guided: one strip directly under the picture says what you just saw and what to try next.
    const strip = h('div', { class: 'guide', 'aria-live': 'polite' });
    const draw = (lastId?: string) => {
      const next = E.tasks.find((tk) => !tasks.has(tk.id));
      const seen = lastId ? E.notes?.[lastId] : undefined;
      strip.replaceChildren(
        seen ? h('div', { class: 'guide-seen' }, h('span', { class: 'guide-tag done' }, L({ en: 'What you just saw', de: 'Was du gerade gesehen hast' })), h('p', null, rich(seen))) : '',
        next
          ? h('div', { class: 'guide-next' }, h('span', { class: 'guide-tag' }, next.challenge ? L({ en: 'Bonus', de: 'Bonus' }) : next.key ? L({ en: 'Try this', de: 'Probier das' }) : L({ en: 'If you are curious', de: 'Für Neugierige' })), h('p', null, rich(next.text)))
          : h('div', { class: 'guide-next' }, h('span', { class: 'guide-tag done' }, L({ en: 'All done', de: 'Alles erledigt' }))));
    };
    const markGuided = (id: string) => { if (!mark(id)) return false; draw(id); return true; };
    const eng = engine.explore(ctx, markGuided);
    draw();
    const stage = eng.el.querySelector('.wb-stage');
    let caption: Element | null = stage;
    while (caption?.nextElementSibling?.classList.contains('stage-caption')) caption = caption.nextElementSibling;
    if (caption) caption.after(strip); else eng.el.prepend(strip);
    // the first sentence of the introduction stays; the rest of the "manual" folds away under the picture
    const introText = L(E.intro);
    const cut = [...introText.matchAll(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„“"])/g)].map((m) => m.index ?? -1).find((i) => i > 40) ?? -1;
    const first = cut > 40 ? introText.slice(0, cut) : introText, rest = cut > 40 ? introText.slice(cut).trim() : '';
    body.append(h('h2', null, rich(E.title)), h('p', { class: 'muted' }, rich(first)), eng.el,
      rest ? h('details', { class: 'panel guide-all' }, h('summary', null, L({ en: 'How to read this picture', de: 'So liest du dieses Bild' })), h('p', { class: 'muted', style: 'margin:8px 0 0' }, rich(rest))) : '',
      h('details', { class: 'panel guide-all' }, h('summary', null, L({ en: 'All things to try', de: 'Alle Aufgaben' })), tasks.el),
      checkBox);
  };

  // ---------- 4. predict ----------
  const predict = (body: HTMLElement, enable: () => void, ctx: StepCtx) => {
    const eng = engine.compact(ctx, U.predictions.map((p) => p.show));
    const stage = h('div', { class: 'reveal', hidden: true }, eng.el);
    const revealText = h('div');
    body.append(h('h2', null, t('stepPredict')), h('p', { class: 'muted' }, t('predictIntro')));
    const run = (i: number) => {
      const p = U.predictions[i];
      if (!p) { enable(); return; }
      const box = h('div', { class: 'stack' });
      body.append(box);
      box.append(renderItem(p.item, (r) => {
        // A missed prediction gets one more worked example before the reveal.
        const extra = r.correct ? null : extraExample(p.extra);
        if (extra) box.append(extra);
        stage.hidden = false;
        box.append(stage, revealText);
        eng.show(p.show);
        revealText.replaceChildren(h('p', { class: 'muted' }, rich(p.revealText)));
        const next = h('button', { class: 'btn quiet block', type: 'button' }, i + 1 < U.predictions.length ? L({ en: 'Next prediction', de: 'Nächste Vorhersage' }) : L({ en: 'Done predicting', de: 'Vorhersagen abgeschlossen' }));
        next.addEventListener('click', () => { next.remove(); run(i + 1); });
        box.append(next);
        (extra ?? stage).scrollIntoView({ behavior: 'smooth', block: extra ? 'start' : 'center' });
      }, { fold: true }));
    };
    run(0);
  };

  // ---------- 5. worked examples, spot the flaw ----------
  const examples = (body: HTMLElement, enable: () => void, ctx: StepCtx) => {
    const eng = engine.compact(ctx, U.examples.map((x) => x.show));
    body.append(h('h2', null, t('stepExamples')), eng.el);
    eng.show(U.examples[0].show);
    for (const ex of U.examples) {
      body.append(h('article', { class: 'panel example' },
        h('h3', null, rich(ex.title), ' ', h('span', { class: 'muted small' }, chem(ex.tag))),
        h('div', { class: 'numbers' }, ex.numbers.map((n) => h('span', null, h('b', null, decimal(n.v)), rich(n.label)))),
        h('p', { style: 'margin:0' }, rich(ex.body)),
        h('p', { class: 'muted', style: 'margin:0' }, rich(ex.soWhat)),
        h('button', { class: 'btn small quiet', type: 'button', onclick: () => { eng.show(ex.show); eng.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, t('showIn3d'))));
    }
    body.append(h('div', { class: 'panel' }, renderItem(U.flaw, () => {
      if (confidentToday(U.predictions.map((p) => p.item.id))) body.append(deeperPanel(U.deeper));
      enable();
    })));
  };

  const explainBack = (body: HTMLElement, enable: () => void) => explainStep(body, enable, U.n, U.explain);
  const wrap = (body: HTMLElement, enable: () => void) => wrapStep(body, enable, U.n, U.terms, U.readings);

  return { n: U.n, title: U.title, steps: [warmup, puzzle, explore, predict, examples, explainBack, wrap] };
}
