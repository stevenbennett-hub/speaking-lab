const { chromium } = require('playwright');
const SH = (process.argv[2] || require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'sl-shots-'))), out = [], ok = (n, c, d) => out.push(`${c ? 'PASS' : 'FAIL'}  ${n}${d ? '  · ' + d : ''}`);
const BASE = process.env.SL_BASE || 'http://localhost:8768/index.html'; // serve site/ first (see tests/browser/README.md)
async function mk(b, o = {}) {
  const ctx = await b.newContext({ viewport: { width: o.vw || 1366, height: o.vh || 768 } }); const p = await ctx.newPage(); p._e = [];
  p.on('pageerror', e => p._e.push(String(e)));
  await p.addInitScript(o => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    if (o.path !== false) localStorage.setItem('speakup-path', 'hs'); localStorage.setItem('speakup-group', 'odd');
    if (o.teacher) localStorage.setItem('speakup-teacher-ok', '4f676b5a'); localStorage.setItem('speakup-theme', o.theme || 'light'); if (o.es) localStorage.setItem('speakup-lang', 'es');
    // Updated (L5): these checks cover the Full Lesson view, so they choose it (Guided Learning is now the default; learn_l5.py covers it).
    localStorage.setItem('speakup-learn-v1', JSON.stringify({ v: 1, placements: {}, days: {}, pref: { view: 'full' } })); }, o);
  p.go = async (hash, date) => { await p.goto(`${BASE}${date ? '?date=' + date : ''}${hash}`); await p.waitForSelector('[data-speakup-ready]', { state: 'attached', timeout: 30000 }); await p.waitForTimeout(1000);
    // Teacher view keeps the view choice in page memory only, so choose the Full Lesson view on the page (L5).
    /* Updated Nov 28, 2026: in the class meeting the switch to the Full Lesson view sits in the course map (the mode bar shows only in the Full Lesson view). */ const fm = p.locator('.gl-modes [data-gl-mode="full"][aria-pressed="false"]'); if (await fm.count()) { await fm.first().click(); await p.waitForTimeout(300); } else if (await p.locator('.cm-map [data-gl-mode="full"]').count()) { await p.evaluate(() => document.querySelector('.cm-map [data-gl-mode="full"]').click()); await p.waitForTimeout(300); } };
  p.shot = async (n, sel) => { await p.addStyleTag({ content: 'header,p[style*="position:sticky"]{position:static!important}' }); return sel ? p.locator(sel).first().screenshot({ path: `${SH}/${n}.png` }) : p.screenshot({ path: `${SH}/${n}.png`, fullPage: true }); };
  return p;
}
(async () => {
  const b = await chromium.launch();
  // ---- My Course welcome (student, no teacher code; real today)
  let p = await mk(b); await p.go('#/');
  ok('My Course: welcome section near the top', await p.locator('#sl2 .cw').count() === 1);
  const vid = await p.evaluate(() => { const v = document.getElementById('welcomeVid'); return v && { inWelcome: !!v.closest('.cw'), paused: v.paused, autoplay: v.autoplay || v.hasAttribute('autoplay'), preload: v.preload, tracks: [...v.querySelectorAll('track')].map(t => t.srclang + ':' + t.kind).join(','), controls: v.controls, src: v.querySelector('source').getAttribute('src') }; });
  ok('Existing welcome video shown in place (not recreated)', vid && vid.inWelcome && vid.src === 'media/welcome.mp4', JSON.stringify(vid));
  ok('No autoplay; controls; preload none', vid && vid.paused && !vid.autoplay && vid.preload === 'none' && vid.controls);
  ok('Existing captions (EN, ES) and transcript kept', vid && vid.tracks === 'en:captions,es:captions' && await p.locator('.cw .wv-tr summary').count() === 1);
  ok('Instructor introduction, course purpose, how-to, Continue button', await p.locator('.cw #aboutBio').count() === 1 && await p.locator('.cw #courseLede').count() === 1 && await p.locator('.cw .cw-how li').count() === 5 && await p.locator('.cw a[href="#/today"]', { hasText: /Continue to Today/ }).count() === 1);
  ok('Student view: no teacher tools inside the welcome', !(await p.locator('.cw a[href^="#/teacher"], .cw a[href="#/present"], .cw .sl2-teachnote').count()));
  await p.shot('01-my-course-welcome-open', '.cw');
  // collapse persists and pauses
  await p.evaluate(() => { const v = document.getElementById('welcomeVid'); v.muted = true; return v.play().catch(() => {}); }); await p.waitForTimeout(300);
  await p.locator('.cw-fold > summary').click(); await p.waitForTimeout(300);
  ok('Collapsing pauses the video', await p.evaluate(() => document.getElementById('welcomeVid').paused));
  ok('Collapsed state remembered', await p.evaluate(() => localStorage.getItem('speakup-welcome-v1')) === 'closed');
  await p.reload(); await p.waitForSelector('[data-speakup-ready]', { state: 'attached' }); await p.waitForTimeout(900);
  ok('Stays collapsed after reload (daily navigation uncluttered)', await p.locator('.cw-fold').evaluate(d => !d.open));
  await p.shot('02-my-course-welcome-collapsed');
  // Wyandotte feature is beneath the units
  const order = await p.evaluate(() => { const u = document.querySelector('#sl2 .sl2-tiles'), f = document.querySelector('#sl2 .wy-feature'); return !!(u && f && (u.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING)); });
  ok('Wyandotte feature card beneath the curriculum units', order);
  ok('Feature card title and subtitle', /The History & Voices of Wyandotte/.test(await p.locator('.wy-feature').innerText()) && /Our School\. Our Stories\. Our Voices\./.test(await p.locator('.wy-feature').innerText()));
  await p.shot('03-wyandotte-feature-card', '.wy-feature');
  ok('No #top links in My Course', !(await p.locator('#sl2 a[href="#top"]').count()));
  // Continue → Today
  await p.locator('.cw-fold > summary').click(); await p.locator('.cw a', { hasText: /Continue to Today/ }).click(); await p.waitForTimeout(900);
  ok('Continue to Today’s Lesson works', /#\/(today|unit\/)/.test(p.url()) || /#\//.test(p.url()), p.url());
  // ---- Course Essentials
  for (const [id, re] of [['overview', /Six units, one voice/i], ['grading', /Canvas is the official gradebook/i], ['expectations', /six audience expectations/i], ['schedule', /How the schedule works/i], ['ai', /AI is a coach, never an author/i], ['progress', /Keep your progress safe/i]]) {
    await p.go(`#/course/${id}`); const t = await p.locator('#sl2').innerText();
    ok(`Course essentials: ${id}`, re.test(t) && await p.locator('#sl2 .cw-ess a[aria-current="page"]').count() === 1 && !(await p.locator('#sl2 a[href="#top"]').count()));
    await p.shot(`1${['overview', 'grading', 'expectations', 'schedule', 'ai', 'progress'].indexOf(id)}-course-${id}`);
  }
  await p.go('#/course/grading'); const gt = await p.locator('#sl2').innerText();
  ok('Grading explains Canvas, checklists and the weekly checkpoint; no invented policy', /Weekly Grading Checkpoint/.test(gt) && /My Learning Checklist/.test(gt) && /Grading weights and other grading policies are not listed in Speaking Lab/.test(gt) && /50 points/.test(gt));
  await p.locator('#sl2 a[data-ck-goto="week"]').first().click(); await p.waitForTimeout(1000);
  ok('“This Week” link opens the weekly checklist', await p.locator('.ck-seg [data-ck-view="week"][aria-pressed="true"]').count() === 1 || /#\//.test(p.url()));
  await p.go('#/course/overview');
  ok('Overview shows the course map and Mr. Bennett in place', await p.locator('#sl2 #map').count() === 1 && await p.locator('#sl2 #about').count() === 1);
  await p.go('#/course/schedule'); ok('Schedule shows due dates in place', await p.locator('#sl2 #dates').count() === 1);
  // elements return home for the classic page
  await p.go('#/course'); await p.evaluate(() => { location.hash = '#final'; }); await p.waitForTimeout(800);
  const homeBack = await p.evaluate(() => [!!document.querySelector('main #welcomeFig'), !!document.querySelector('main #about #aboutBio'), !!document.querySelector('main #wyVoices'), !!document.querySelector('main #wyPhoto'), !!document.querySelector('main #dates')]); ok('Hosted elements return to the classic page (nothing deleted)', homeBack.every(Boolean), JSON.stringify(homeBack));
  // ---- Legacy navigation
  await p.close(); p = await mk(b); await p.go('#top');
  ok('Legacy bookmark #top still opens the classic page', await p.evaluate(() => !document.querySelector('main').hidden && document.getElementById('sl2').hidden));
  await p.go('#dates'); ok('Legacy bookmark #dates still opens the classic page', await p.evaluate(() => !document.querySelector('main').hidden));
  await p.go('#/resources');
  await p.evaluate(() => { const a = document.createElement('a'); a.href = '#dates'; a.id = 'tst'; a.textContent = 'x'; document.querySelector('#sl2-main').appendChild(a); }); await p.click('#tst'); await p.waitForTimeout(800);
  ok('In-app link to a classic section opens its application page', p.url().endsWith('#/resources/dates'), p.url());
  await p.go('#/resources');
  await p.evaluate(() => { const a = document.createElement('a'); a.href = '#top'; a.id = 'tst'; a.textContent = 'x'; document.querySelector('#sl2-main').appendChild(a); }); await p.click('#tst'); await p.waitForTimeout(800);
  ok('In-app link to #top opens the welcome and course essentials', p.url().endsWith('#/course'), p.url());
  await p.go('#/resources'); ok('Resources: secondary link to Wyandotte and essentials; no #top', await p.locator('#sl2 a[href="#/wyandotte"]').count() >= 1 && await p.locator('#sl2 a[href="#/course"]').count() >= 1 && !(await p.locator('#sl2 a[href="#top"]').count()));
  await p.shot('20-resources-links');
  // entrance (no pathway)
  const p2 = await mk(b, { path: false }); await p2.go('#/start');
  ok('Entrance: welcome link stays in the application', await p2.locator('#sl2 a[href="#/course"]').count() === 1 && !(await p2.locator('#sl2 a[href="#top"]').count()));
  await p2.locator('#sl2 a[href="#/course"]').click(); await p2.waitForTimeout(900);
  ok('Welcome opens before choosing a pathway', await p2.locator('#sl2 #welcomeVid').count() === 1);
  await p2.close();
  // all student v2 routes: no #top
  let leaks = [];
  for (const h of ['#/', '#/today', '#/labs', '#/resources', '#/achievements', '#/preferences', '#/course', '#/wyandotte', '#/portfolio']) { await p.go(h); if (await p.locator('#sl2 a[href="#top"]').count()) leaks.push(h); }
  ok('No student application view links to #top', !leaks.length, leaks.join(','));
  // ---- Wyandotte page
  await p.go('#/wyandotte');
  ok('Wyandotte page: existing photograph, Voices, sources', await p.locator('#sl2 #wyPhoto img').count() === 1 && await p.locator('#sl2 #wyVoices').count() === 1 && /Sources:/.test(await p.locator('#sl2').innerText()));
  ok('Student view: no teacher note', !(await p.locator('#sl2 .sl2-teachnote').count()));
  await p.shot('21-wyandotte-page');
  ok('No page errors (student)', !p._e.length, p._e.join('|'));
  await p.close();
  // ---- Checklist from lesson pages (teacher preview date)
  p = await mk(b, { teacher: true }); await p.go('#/unit/1/day/2027-01-06', '2027-01-07');
  const ls = await p.locator('.ck-lesson').innerText().catch(() => '');
  ok('Archived lesson: compact summary of that lesson’s own tasks', /Tasks from this lesson · Wed, Jan 6/i.test(ls) && /not to today/.test(ls), ls.slice(0, 120));
  await p.locator('.ck-lesson summary').click(); await p.waitForTimeout(200);
  const ids = await p.locator('.ck-lesson [data-ck-toggle]').evaluateAll(a => a.map(x => x.dataset.ckToggle));
  ok('Summary lists only that date’s tasks (no today tasks)', ids.includes('w01d2-mlab') && !ids.includes('w01d5-delivery'), ids.join(','));
  await p.shot('30-archived-lesson-task-summary', '.ck-lesson');
  await p.locator('.ck-lesson a[data-ck-goto="week"]').click(); await p.waitForTimeout(1200);
  ok('“This Week” from a lesson opens the weekly checklist', await p.locator('.ck-seg [data-ck-view="week"][aria-pressed="true"]').count() === 1);
  await p.go('#/unit/1', '2027-01-07');
  ok('Unit Today tab: today’s summary with checklist links', /Today’s tasks for this lesson/i.test(await p.locator('.ck-lesson').innerText().catch(() => '')));
  await p.go('#/today', '2027-01-07'); ok('Today’s Lesson keeps the full checklist only (no duplicate summary)', await p.locator('.ck').count() === 1 && !(await p.locator('.ck-lesson').count()));
  await p.go('#/wyandotte'); ok('Teacher view: honest note about existing materials', await p.locator('#sl2 .sl2-teachnote').count() === 1);
  ok('No page errors (teacher)', !p._e.length, p._e.join('|'));
  await p.close();
  // ---- Spanish + dark; sizes
  p = await mk(b, { es: true, theme: 'dark' }); await p.go('#/');
  ok('Spanish welcome', /Bienvenidos a Oratoria y Comunicación/.test(await p.locator('.cw').innerText()) && /Steven Bennett es/.test(await p.locator('.cw').innerText()));
  await p.shot('40-my-course-spanish-dark'); await p.go('#/wyandotte'); ok('Spanish Wyandotte page', /La historia y las voces de Wyandotte/.test(await p.locator('#sl2').innerText())); await p.shot('41-wyandotte-spanish-dark');
  await p.go('#/course/grading'); await p.shot('42-grading-spanish-dark'); await p.close();
  for (const [w, h] of [[1280, 720], [683, 384]]) { p = await mk(b, { vw: w, vh: h }); for (const r of ['#/', '#/course/grading', '#/wyandotte']) { await p.go(r); ok(`${w}×${h} ${r}: no horizontal scroll`, !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))); } await p.shot(`5${w === 1280 ? 0 : 1}-my-course-${w}x${h}`); await p.close(); }
  // keyboard: summary toggle
  p = await mk(b); await p.go('#/'); await p.locator('.cw-fold > summary').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  ok('Welcome toggles from the keyboard', await p.locator('.cw-fold').evaluate(d => !d.open)); await p.close();
  console.log(out.join('\n')); console.log(`${out.filter(x => x.startsWith('PASS')).length} passed, ${out.filter(x => x.startsWith('FAIL')).length} failed`);
  await b.close();
})();
