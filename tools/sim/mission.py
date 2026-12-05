# Walk every mission of the Observatory in a phone-sized headless browser, with a wrong try in each, and save
# a screenshot of every state.
#   python3 tools/sim/mission.py http://localhost:5174/ en <screenshot dir> [mission ids, comma-separated]
# Needs the dev server (npx vite --port 5174) and a Chromium or Chrome for Playwright.
import sys, asyncio, os
from playwright.async_api import async_playwright
BASE = sys.argv[1]; LANG = sys.argv[2]; OUT = sys.argv[3]
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else ['salt', 'balloon', 'twins', 'limp', 'label', 'glow', 'shatter', 'wet', 'plate', 'fizz', 'lighter', 'vinaigrette', 'ice', 'redgold', 'sugar', 'exhaust', 'flame', 'drip']
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
T = (lambda en, de: en if LANG == 'en' else de)

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await br.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        n = 0
        async def shot(name, wait=1200):
            nonlocal n; n += 1
            await pg.wait_for_timeout(wait)
            await pg.screenshot(path=f"{OUT}/{LANG}-{n:02d}-{name}.png", full_page=True)
        async def tap(text, times=1, exact=False):
            for _ in range(times):
                await pg.get_by_role('button', name=text, exact=exact).first.click(); await pg.wait_for_timeout(150)
        async def cell(z): await pg.locator(f'.pt-cell[data-z="{z}"]').click(); await pg.wait_for_timeout(200)
        async def rung(r): await pg.locator(f'.zl-rung[data-rung="{r}"]').click()
        async def start(mid):
            await pg.locator(f'.q-item[data-id="{mid}"]').click(); await shot(mid + '-brief', 400)
            await tap(T('To the lab', 'Ins Labor'))
        async def finish(mid):
            await tap(T('What did we find?', 'Was haben wir herausgefunden?')); await shot(mid + '-wrap', 2600)
            await tap(T('Back to the sky', 'Zurück zum Himmel')); await pg.wait_for_timeout(300)
        nxt = T('Next stage', 'Nächste Etappe'); last = T('What did we find?', 'Was haben wir herausgefunden?')
        async def until(name, ms=40000): await pg.get_by_role('button', name=name).wait_for(timeout=ms)
        async def opt(k): await pg.locator('.q-opt').nth(k).click(); await pg.wait_for_timeout(200)
        async def temp(v): await pg.evaluate("v => { const i = document.querySelector('.pbox-heat input'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); }", v)

        await pg.goto(BASE); await pg.wait_for_timeout(600)
        await tap('English' if LANG == 'en' else 'Deutsch'); await shot('welcome', 300)
        await pg.locator('.q-name').fill('Pip'); await tap(T("Let's find out", 'Finden wir es heraus')); await shot('home-dark', 400)

        if 'salt' in ONLY:
            await start('salt'); await shot('salt-s1')
            await cell(12); await shot('salt-s1-miss', 300); await cell(11); await shot('salt-s1-solved', 300)
            await tap(nxt); await cell(19); await shot('salt-s2-solved', 300)
            await tap(nxt); await shot('salt-s3', 300)
            await cell(16); await shot('salt-s3-miss', 300); await tap(T('A hint, please', 'Bitte einen Tipp')); await cell(35); await shot('salt-s3-solved', 300)
            await finish('salt')
        if 'balloon' in ONLY:
            await start('balloon'); await shot('balloon-s1', 2200)
            await tap(T('Next:', 'Weiter:')); await shot('balloon-s1-solved', 1500)
            await tap(nxt); await tap(T('Next:', 'Weiter:'), 5); await shot('balloon-s2-n', 1500)
            await tap(T('The second shell is full here', 'Hier ist die zweite Schale voll')); await shot('balloon-s2-miss', 300)
            await tap(T('Next:', 'Weiter:'), 3); await tap(T('The second shell is full here', 'Hier ist die zweite Schale voll')); await shot('balloon-s2-solved', 1500)
            await tap(nxt); await tap(T('Next:', 'Weiter:'), 6); await tap(T('This is the one', 'Das ist es')); await shot('balloon-s3-miss', 1200)
            await tap(T('Next:', 'Weiter:'), 2); await tap(T('This is the one', 'Das ist es')); await shot('balloon-s3-solved', 1500)
            await finish('balloon'); await shot('home-two-lit', 300)
        if 'twins' in ONLY:
            prev = T('previous element', 'voriges Element'); fwd = T('Next:', 'Weiter:')
            await start('twins'); await shot('twins-s1', 2000)
            await tap(prev, 8); await shot('twins-s1-solved', 1500)
            await tap(nxt); await tap(fwd, 8); await tap(T('This is the relative', 'Das ist der Verwandte')); await shot('twins-s2-miss', 1200)
            await tap(fwd, 8); await tap(T('This is the relative', 'Das ist der Verwandte')); await shot('twins-s2-solved', 1500)
            await tap(nxt); await shot('twins-s3', 1500)
            await pg.locator('.q-opt').nth(0).click(); await shot('twins-s3-miss', 400)
            await pg.locator('.q-opt').nth(1).click(); await shot('twins-s3-solved', 2000)
            await finish('twins')
        if 'limp' in ONLY:
            fwd = T('Next:', 'Weiter:')
            await start('limp'); await shot('limp-s1', 2000)
            await tap(T('previous element', 'voriges Element')); await shot('limp-s1-back', 800)
            await tap(fwd, 4); await shot('limp-s1-n', 1500); await tap(fwd, 3); await shot('limp-s1-solved', 1500)
            await tap(nxt); await tap(fwd); await shot('limp-s2-solved', 1500)
            await tap(nxt); await shot('limp-s3', 1200)
            await opt(0); await shot('limp-s3-miss', 400); await opt(2); await shot('limp-s3-solved', 2000)
            await finish('limp')
        if 'label' in ONLY:
            take = T('Take one electron away', 'Ein Elektron wegnehmen')
            await start('label'); await shot('label-s1', 2000)
            await tap(take); await shot('label-s1-solved', 1500)
            await tap(nxt); await tap(take); await shot('label-s2-one', 1200); await tap(take); await shot('label-s2-solved', 1500)
            await tap(nxt); await shot('label-s3', 1200)
            await opt(0); await tap(take); await shot('label-s3-away', 1200)
            await tap(T('Give one back', 'Eines zurückgeben')); await tap(T('Add one electron', 'Ein Elektron dazugeben')); await shot('label-s3-solved', 1500)
            await finish('label')
        if 'glow' in ONLY:
            await start('glow'); await shot('glow-s1', 2000)
            await tap('3 → 2', exact=True); await shot('glow-s1-solved', 1500)
            await tap(nxt); await tap('4 → 2', exact=True); await shot('glow-s2-miss', 1500)
            await tap('6 → 2', exact=True); await shot('glow-s2-solved', 1500)
            await tap(nxt); await tap('5 → 2', exact=True); await shot('glow-s3-miss', 1200)
            await tap('2 → 1', exact=True); await shot('glow-s3-solved', 1500)
            await finish('glow'); await shot('home-map-lit', 300)
        if 'shatter' in ONLY:
            await start('shatter'); await shot('shatter-s1', 2200)
            await tap(T('Hand the electrons over', 'Elektronen übergeben')); await pg.get_by_role('button', name=nxt).wait_for(timeout=30000); await shot('shatter-s1-solved', 600)
            await tap(nxt); await tap(T('Show one ion and its neighbours', 'Ein Ion und seine Nachbarn zeigen')); await pg.get_by_role('button', name=nxt).wait_for(timeout=30000); await shot('shatter-s2-solved', 1500)
            await tap(nxt); await shot('shatter-s3', 1500)
            await pg.locator('.q-opt').nth(0).click(); await pg.get_by_role('button', name=T('What did we find?', 'Was haben wir herausgefunden?')).wait_for(timeout=30000); await shot('shatter-s3-solved', 800)
            await finish('shatter')
        if 'wet' in ONLY:
            bat = T('Connect the battery', 'Batterie anschließen')
            await start('wet'); await shot('wet-s1', 2000)
            await tap(bat); await pg.get_by_role('button', name=nxt).wait_for(timeout=30000); await shot('wet-s1-solved', 600)
            await tap(nxt); await tap(bat); await pg.locator('.q-note.miss').wait_for(timeout=30000); await shot('wet-s2-dry', 600)
            await pg.locator('.chip[data-id="NaCl-aq"]').click(); await pg.get_by_role('button', name=nxt).wait_for(timeout=30000); await shot('wet-s2-solved', 600)
            await tap(nxt); await shot('wet-s3', 1500)
            await pg.locator('.q-opt').nth(1).click(); await tap(bat); await pg.get_by_role('button', name=T('What did we find?', 'Was haben wir herausgefunden?')).wait_for(timeout=30000); await shot('wet-s3-solved', 600)
            await finish('wet')
        if 'plate' in ONLY:
            chip = lambda name: pg.locator(f'.chip[data-id="{name}"]')
            await start('plate'); await shot('plate-s1', 2200)
            await chip('H–Cl').click(); await until(nxt); await shot('plate-s1-solved', 600)
            await tap(nxt); await chip('C–H').click(); await shot('plate-s2-miss', 1200)
            await chip('O–H').click(); await shot('plate-s2-oh', 1500); await opt(1); await shot('plate-s2-end-miss', 300); await opt(0); await shot('plate-s2-solved', 600)
            await tap(nxt); await shot('plate-s3', 1200)
            await opt(1); await chip('Na–Cl').click(); await until(last); await shot('plate-s3-solved', 600)
            await finish('plate')
        if 'fizz' in ONLY:
            await start('fizz'); await shot('fizz-s1', 2500)
            await tap(T('Show the pulls', 'Pfeile zeigen')); await until(nxt); await shot('fizz-s1-solved', 600)
            await tap(nxt); await shot('fizz-s2', 2500)
            await tap(T('Lone pairs: no push', 'Freie Paare: kein Schub')); await shot('fizz-s2-straight', 2500)
            await tap(T('Lone pairs: push again', 'Freie Paare: wieder mit Schub')); await until(nxt); await shot('fizz-s2-solved', 600)
            await tap(nxt); await shot('fizz-s3', 800)
            await opt(0); await tap(T('Build ammonia', 'Ammoniak bauen')); await until(last); await shot('fizz-s3-solved', 600)
            await finish('fizz')
        if 'lighter' in ONLY:
            await start('lighter'); await shot('lighter-s1', 3500)
            await pg.locator('.chip[data-id="C8H18"]').click(); await until(nxt); await shot('lighter-s1-solved', 600)
            await tap(nxt); await tap(T('Electron clouds', 'Elektronenwolken')); await until(nxt); await shot('lighter-s2-solved', 600)
            await tap(nxt); await shot('lighter-s3', 2500)
            await opt(0); await shot('lighter-s3-picked', 400); await temp(-10); await until(last); await shot('lighter-s3-solved', 600)
            await finish('lighter')
        if 'vinaigrette' in ONLY:
            await start('vinaigrette'); await shot('vin-s1', 2500)
            await pg.locator('[data-mix="C6H14"]').click(); await pg.get_by_role('button', name=nxt).wait_for(timeout=40000); await shot('vin-s1-solved', 600)
            await tap(nxt); await tap(T('Hydrogen bonds', 'Wasserstoffbrücken')); await pg.get_by_role('button', name=nxt).wait_for(timeout=40000); await shot('vin-s2-solved', 600)
            await tap(nxt); await shot('vin-s3', 800)
            await pg.locator('.q-opt').nth(0).click(); await pg.locator('[data-mix="C2H5OH"]').click(); await pg.get_by_role('button', name=T('What did we find?', 'Was haben wir herausgefunden?')).wait_for(timeout=40000); await shot('vin-s3-solved', 600)
            await finish('vinaigrette'); await shot('home-level2', 300)
        if 'ice' in ONLY:
            await start('ice'); await shot('ice-s1', 2500)
            await tap(T('Hydrogen bonds', 'Wasserstoffbrücken')); await until(nxt); await shot('ice-s1-solved', 600)
            await tap(nxt); await shot('ice-s2', 1200); await opt(0); await temp(-8); await until(nxt); await shot('ice-s2-solved', 600)
            await tap(nxt); await shot('ice-s3', 1500)
            await opt(1); await pg.locator('[data-mix="ice"]').click(); await until(last); await shot('ice-s3-solved', 600)
            await finish('ice')
        if 'redgold' in ONLY:
            await start('redgold'); await shot('redgold-s1', 2200)
            await rung('particles'); await shot('redgold-s1-solved', 2200)
            await tap(nxt); await tap('− 50 g', 2, exact=True); await rung('moles'); await shot('redgold-s2-97', 2200)
            await tap('− 10 g', 3, exact=True); await tap('− 1 g', 3, exact=True); await shot('redgold-s2-solved', 2200)
            await tap(nxt); await tap(T('Melt the ring', 'Ring schmelzen')); await shot('redgold-s3-miss', 1500)
            await rung('moles'); await tap('− 10 g', 2, exact=True); await tap('− 1 g', 3, exact=True); await shot('redgold-s3-27', 2200)
            await tap(T('Melt the ring', 'Ring schmelzen')); await shot('redgold-s3-solved', 800)
            await finish('redgold'); await shot('home-all-lit', 300)
        if 'sugar' in ONLY:
            rungs = pg.locator('.zl-rungs button')
            await start('sugar'); await shot('sugar-s1', 2500)
            await tap(T('Open the formula', 'Formel öffnen')); await shot('sugar-s1-open', 1500); await until(nxt); await shot('sugar-s1-solved', 600)
            await tap(nxt); await shot('sugar-s2', 2000)
            await tap('+ 100 g', 2); await tap('+ 10 g', 4); await shot('sugar-s2-near', 1200); await tap('+ 1 g', 2); await shot('sugar-s2-solved', 1500)
            await tap(nxt); await shot('sugar-s3', 1500)
            await opt(0); await tap(T('Put both on the balance', 'Beides auf die Waage')); await shot('sugar-s3-both', 2500)
            await rungs.nth(1).click(); await until(last); await shot('sugar-s3-solved', 600)
            await finish('sugar')
        if 'exhaust' in ONLY:
            rungs = pg.locator('.zl-rungs button')
            plus = lambda f: pg.get_by_role('button', name=f'+ {f}', exact=True)
            await start('exhaust'); await shot('exhaust-s1', 2500)
            await plus('H2O').click(); await shot('exhaust-s1-step', 1200); await plus('H2').click(); await until(nxt); await shot('exhaust-s1-solved', 600)
            await tap(nxt); await shot('exhaust-s2', 2000)
            await plus('H2O').click(); await plus('O2').click(); await until(nxt); await shot('exhaust-s2-solved', 600)
            await tap(nxt); await shot('exhaust-s3', 1500)
            await opt(0); await rungs.nth(0).click(); await until(last); await shot('exhaust-s3-solved', 600)
            await finish('exhaust')
        if 'flame' in ONLY:
            light = T('Light it', 'Anzünden')
            await start('flame'); await shot('flame-s1', 2500)
            await tap(light); await until(nxt); await shot('flame-s1-solved', 600)
            await tap(nxt); await shot('flame-s2', 1500)
            await tap(light); await shot('flame-s2-left', 5000)
            await pg.get_by_role('button', name='+ 1', exact=True).click(); await pg.get_by_role('button', name='+ 1', exact=True).click(); await shot('flame-s2-set', 1200)
            await tap(light); await until(nxt); await shot('flame-s2-solved', 600)
            await tap(nxt); await shot('flame-s3', 2500)
            await opt(0); await tap(light); await until(last); await shot('flame-s3-solved', 600)
            await finish('flame')
        if 'drip' in ONLY:
            steps = pg.locator('.bench-steps button')
            async def weigh(tens, ones, tenths, hundredths):
                for idx, k in ((7, tens), (6, ones), (5, tenths), (4, hundredths)):
                    for _ in range(k): await steps.nth(idx).click()
                await pg.wait_for_timeout(300)
            make = T('Dissolve and fill to the mark', 'Lösen und bis zur Eichmarke auffüllen')
            await start('drip'); await shot('drip-s1', 2500)
            await weigh(0, 3, 0, 0); await shot('drip-s1-plan', 600); await tap(make); await shot('drip-s1-miss', 1500)
            await weigh(0, 2, 2, 5); await shot('drip-s1-ready', 600); await tap(make); await shot('drip-s1-solved', 2000)
            await tap(nxt); await tap(T('Zoom in on the particles', 'Teilchen zeigen')); await until(nxt); await shot('drip-s2-solved', 600)
            await tap(nxt); await shot('drip-s3', 1500)
            await opt(0); await weigh(1, 2, 5, 0); await shot('drip-s3-ready', 600); await tap(make); await until(last); await shot('drip-s3-solved', 600)
            await finish('drip')
        await pg.locator('.nav a').nth(3).click(); await shot('settings', 300)
        state = await pg.evaluate("() => JSON.parse(localStorage.getItem('observatory.v1')).quest")
        print('lit:', state); print('page errors:', errors or 'none')
        await br.close()
asyncio.run(main())
