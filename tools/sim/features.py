# Walks the Observatory's features that are not missions: fading stars and the two-minute rekindle, tappable
# terms, and the sky file in the settings. Lit stars are written into the browser's storage and the date is
# set with ?today=, so nothing has to be played first.
#   python3 tools/sim/features.py http://localhost:5174/ en <screenshot dir>
import sys, asyncio, os, json
from playwright.async_api import async_playwright
BASE = sys.argv[1].rstrip('/'); LANG = sys.argv[2]; OUT = sys.argv[3]
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
T = (lambda en, de: en if LANG == 'en' else de)
LIT = {'shatter': '2026-12-01', 'wet': '2026-12-01', 'wire': '2026-12-01', 'tablet': '2026-12-08', 'steps': '2026-12-09'}

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, accept_downloads=True)
        pg = await ctx.new_page()
        errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
        n = 0
        async def shot(name, wait=700):
            nonlocal n; n += 1
            await pg.wait_for_timeout(wait); await pg.screenshot(path=f"{OUT}/{LANG}-{n:02d}-{name}.png", full_page=True)
        async def state(): return json.loads(await pg.evaluate("localStorage.getItem('observatory.v1')"))
        async def goto(day, route=''):
            await pg.goto(f"{BASE}/?today={day}#/{route}"); await pg.reload(); await pg.wait_for_timeout(700)
        await pg.goto(BASE + '/'); await pg.wait_for_timeout(500)
        await pg.get_by_role('button', name='English' if LANG == 'en' else 'Deutsch').click()
        await pg.locator('.q-name').fill('Pip'); await pg.get_by_role('button', name=T("Let's find out", 'Finden wir es heraus')).click(); await pg.wait_for_timeout(300)
        st = await state(); st['quest'] = {'lit': LIT, 'name': 'Pip'}
        await pg.evaluate("s => localStorage.setItem('observatory.v1', s)", json.dumps(st))

        # 1 fading: on 2026-12-10 the three Crystal stars (lit on the 1st, 3 days of light) flicker, the Lemon's do not
        await goto('2026-12-10'); await shot('home-flicker')
        dim = await pg.locator('.q-item.dim').count(); print('flickering stars:', dim); assert dim == 3
        # 2 rekindle one of them, with one wrong answer; then one cleanly
        await pg.locator('.q-item[data-id="shatter"]').click(); await shot('rekindle-q1')
        await pg.locator('.q-opt[data-right="false"]').first.click(); await shot('rekindle-q1-wrong', 300)
        while True:
            btn = pg.locator('.q-game .btn.block'); await btn.click(); await pg.wait_for_timeout(300)
            if not await pg.locator('.q-options').count(): break
            await shot('rekindle-cloze', 200); await pg.locator('.q-opt[data-right="true"]').click()
        await shot('rekindle-done-slip', 1500)
        await pg.get_by_role('button', name=T('Back to the sky', 'Zurück zum Himmel')).click(); await pg.wait_for_timeout(300)
        await pg.locator('.q-item[data-id="wet"]').click(); await pg.wait_for_timeout(400)
        while await pg.locator('.q-options').count():
            await pg.locator('.q-opt[data-right="true"]').click(); await pg.locator('.q-game .btn.block').click(); await pg.wait_for_timeout(300)
        await shot('rekindle-done-clean', 1500)
        kept = (await state())['quest']['kept']; print('kept:', kept)
        assert kept['shatter'] == {'last': '2026-12-10', 'n': 0} and kept['wet'] == {'last': '2026-12-10', 'n': 1}
        # 3 four days on: shatter (3 days) flickers again, wet (7 days) still shines; with fading off nothing flickers
        await goto('2026-12-14'); ids = await pg.locator('.q-item.dim').evaluate_all("els => els.map(e => e.dataset.id)"); print('flickering on the 14th:', ids)
        assert 'shatter' in ids and 'wet' not in ids
        await goto('2026-12-14', 'settings'); await shot('settings')
        await pg.locator('[data-fade="false"]').click(); await goto('2026-12-14'); assert await pg.locator('.q-item.dim').count() == 0
        await goto('2026-12-14', 'settings'); await pg.locator('[data-fade="true"]').click()
        # 4 the sky file: save, darken the sky, load it again
        async with pg.expect_download() as dl: await pg.locator('[data-act="save-sky"]').click()
        path = f"{OUT}/sky-{LANG}.json"; await (await dl.value).save_as(path); print('saved file:', sorted(json.load(open(path)).keys()))
        reset = pg.get_by_role('button', name=T('Darken the sky again (reset progress)', 'Himmel wieder verdunkeln (Fortschritt zurücksetzen)')); await reset.click()
        await pg.get_by_role('button', name=T('Tap again to reset everything', 'Noch einmal tippen, um alles zurückzusetzen')).click(); await pg.wait_for_timeout(400)
        assert (await state())['quest']['lit'] == {}
        await goto('2026-12-14', 'settings'); await pg.locator('input[type=file]').set_input_files(path); await shot('settings-loaded', 600)
        q = (await state())['quest']; print('after loading:', len(q['lit']), 'stars,', len(q.get('kept', {})), 'rekindlings'); assert len(q['lit']) == 5 and q['kept']['wet']['n'] == 1
        open(f"{OUT}/bad.json", 'w').write('{"app":"something else"}'); await pg.locator('input[type=file]').set_input_files(f"{OUT}/bad.json"); await shot('settings-badfile', 400)
        # 5 terms: in the brief of The dry wire the word introduced in The salt that shatters is tappable
        await goto('2026-12-14', 'mission/wire'); await pg.wait_for_timeout(400)
        terms = await pg.locator('.q-term').evaluate_all("els => els.map(e => e.textContent)"); print('tappable in the brief of The dry wire:', terms)
        assert terms, 'no tappable term'
        await pg.locator('.q-term').first.click(); await shot('terms-card', 500)
        assert await pg.locator('.q-term-card').count() == 1
        await pg.mouse.click(20, 20); await pg.wait_for_timeout(200); assert await pg.locator('.q-term-card').count() == 0
        print('page errors:', errors or 'none'); await br.close()
asyncio.run(main())
