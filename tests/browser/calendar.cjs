const { chromium } = require('playwright');
const SH = (process.argv[2] || require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'sl-shots-'))), out = [], ok = (n, c, d) => out.push(`${c ? 'PASS' : 'FAIL'}  ${n}${d ? '  · ' + d : ''}`);
const BASE = process.env.SL_BASE || 'http://localhost:8768/index.html'; // serve site/ first (see tests/browser/README.md)
async function mk(b, o = {}) {
  const ctx = await b.newContext({ viewport: { width: o.vw || 1366, height: o.vh || 768 } }); const p = await ctx.newPage(); p._e = [];
  p.on('pageerror', e => p._e.push(String(e)));
  await p.addInitScript(o => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.setItem('speakup-path', 'hs'); localStorage.setItem('speakup-group', o.group || 'odd');
    localStorage.setItem('speakup-teacher-ok', '4f676b5a'); localStorage.setItem('speakup-theme', o.theme || 'light'); if (o.es) localStorage.setItem('speakup-lang', 'es'); if (o.ck) localStorage.setItem('speakup-checklist-v1', o.ck); }, o);
  p.go = async (hash, date) => { await p.goto(`${BASE}${date ? '?date=' + date : ''}${hash}`); await p.waitForSelector('[data-speakup-ready]', { state: 'attached', timeout: 30000 }); await p.waitForTimeout(1000); };
  p.shot = async (n, sel) => { await p.addStyleTag({ content: 'header,p[style*="position:sticky"]{position:static!important}' }); return sel ? p.locator(sel).first().screenshot({ path: `${SH}/${n}.png` }) : p.screenshot({ path: `${SH}/${n}.png`, fullPage: true }); };
  return p;
}
const D = '2027-01-12';
(async () => {
  const b = await chromium.launch();
  let p = await mk(b, { ck: JSON.stringify({ v: 1, done: { 'u1-speech': '2027-01-11' }, canvas: {} }) }); await p.go('#/today', D);
  // nav
  const nav = await p.locator('header nav.links a').evaluateAll(a => a.map(x => x.getAttribute('href')));
  ok('Primary navigation: Calendar between My Course and Learning Labs', JSON.stringify(nav) === JSON.stringify(['#/today', '#/', '#/calendar', '#/labs', '#/resources', '#/achievements']), nav.join(' '));
  ok('Preferences stays a utility control', await p.locator('header .hutil a.prefbtn').count() === 1);
  // consistency: Today's Lesson checkpoint speech days (odd)
  await p.locator('.ck-seg [data-ck-view="week"]').click(); await p.waitForTimeout(400);
  const cpText = await p.locator('.ck-checkpoint').innerText().catch(() => '');
  await p.locator('header nav.links a[href="#/calendar"]').click(); await p.waitForTimeout(1200);
  ok('Calendar opens from the header (current page marked)', p.url().endsWith('#/calendar') && await p.locator('header nav.links a[href="#/calendar"][aria-current="page"]').count() === 1);
  ok('Monthly view renders (Mon–Fri grid, caption, column headers)', await p.locator('.cal-grid th[scope="col"]').count() === 5 && /January 2027/.test(await p.locator('#calTitle').innerText()));
  await p.shot('01-calendar-month-odd');
  const ev = await p.evaluate(() => SLCalendar.events());
  const sp = ev.find(e => e.id === 'speech-1');
  ok('Speech window matches the weekly checklist checkpoint', sp && sp.days.every(d => cpText.includes(new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }))), JSON.stringify(sp && sp.days));
  const cls = ev.filter(e => e.type === 'class').map(e => e.date);
  const meet = await p.evaluate(() => SLSchedule.meetings(SL2.opts('odd')).map(m => m.date));
  ok('Class days = Today’s Lesson meetings (single source)', JSON.stringify(cls) === JSON.stringify(meet));
  const tl = await p.evaluate(() => nextDues(40).filter(e => e.type === 'test').map(e => `${e.d.getFullYear()}-${String(e.d.getMonth() + 1).padStart(2, '0')}-${String(e.d.getDate()).padStart(2, '0')}`));
  ok('Unit tests = the due-date events Today’s Lesson shows', tl.every(d => ev.some(e => e.type === 'test' && e.date === d)), tl.join(','));
  ok('Odd periods: no class on even Wednesday Jan 13', !ev.some(e => e.type === 'class' && e.date === '2027-01-13') && ev.some(e => e.type === 'class' && e.date === '2027-01-20'));
  // navigation
  await p.locator('[data-cal-step="1"]').click(); await p.waitForTimeout(300);
  ok('Next month', /February 2027/.test(await p.locator('#calTitle').innerText()));
  ok('Focus stays on the arrow (keyboard)', await p.evaluate(() => document.activeElement && document.activeElement.dataset.calStep === '1'));
  await p.locator('[data-cal-step="-1"]').click(); await p.locator('[data-cal-step="-1"]').click(); await p.waitForTimeout(300);
  ok('Previous month', /December 2026/.test(await p.locator('#calTitle').innerText()));
  await p.locator('[data-cal-today]').click(); await p.waitForTimeout(300);
  ok('Return to Today', /January 2027/.test(await p.locator('#calTitle').innerText()) && await p.locator('.cal-grid td.is-today').count() === 1);
  // event details
  await p.locator('.cal-ev[data-cal-ev="speech-1"]').first().click(); await p.waitForTimeout(400);
  const det = await p.locator('.cal-det').innerText();
  ok('Clickable event details: speech window, points, rubric link', /Performance window/i.test(det) && /50 points/.test(det) && await p.locator('.cal-det a[href="#/unit/1/guide"]').count() === 1, det.slice(0, 200));
  ok('Student-reported completion distinguished from grading', /You checked this off in your checklist .* not a submission or a grade/.test(det));
  ok('Focus moves to the details heading', await p.evaluate(() => document.activeElement && document.activeElement.id === 'calDetH'));
  await p.shot('02-calendar-event-details', '.cal-side');
  // filters
  await p.locator('[data-cal-filter="class"]').click(); await p.waitForTimeout(300);
  ok('Filter hides class days (pressed state)', await p.locator('[data-cal-filter="class"]').getAttribute('aria-pressed') === 'false' && !(await p.locator('.cal-grid .cal-class').count()));
  await p.locator('[data-cal-filter="class"]').click(); await p.locator('[data-cal-filter="prep"]').click(); await p.waitForTimeout(300);
  ok('Filter hides preparation and rehearsal', !(await p.locator('.cal-grid .cal-prep').count()));
  await p.locator('[data-cal-filter="prep"]').click(); await p.waitForTimeout(300);
  // week view
  await p.locator('[data-cal-view="week"]').click(); await p.waitForTimeout(400);
  ok('Weekly agenda renders five days', await p.locator('.cal-agenda > li').count() === 5 && /Course week 2/.test(await p.locator('#calTitle').innerText()));
  await p.shot('03-calendar-week-agenda');
  await p.locator('[data-cal-step="1"]').click(); await p.waitForTimeout(300);
  ok('Week agenda: next week shows MLK Day and the short week', /MLK Day/.test(await p.locator('.cal-agenda').innerText()) && await p.locator('.cal-shortnote').count() === 1);
  await p.shot('04-calendar-week-mlk-short-week');
  // deadlines panel
  const dl = await p.locator('.cal-dead').innerText();
  ok('Upcoming deadlines: name, window, points, type, rubric link, Canvas expectation', /Speeches: Self-Introduction Speech/.test(dl) && /50 pts/.test(dl) && /Requirements and rubric/.test(dl) && /Canvas/.test(dl));
  await p.locator('.cal-dl').nth(1).click(); await p.waitForTimeout(400);
  ok('Deadline opens its details and moves the calendar to it', (await p.locator('.cal-det h3').innerText()).length > 3);
  await p.shot('05-calendar-upcoming-deadlines', '.cal-dead');
  ok('No proposed grading for students', !(await p.evaluate(() => SLCalendar.events().some(e => e.graded && e.graded.status !== 'approved'))));
  ok('No page errors', !p._e.length, p._e.join('|'));
  await p.close();
  // even group
  p = await mk(b, { group: 'even' }); await p.go('#/calendar', D);
  const ev2 = await p.evaluate(() => SLCalendar.events());
  ok('Even periods: Wednesday Jan 13 class; Jan 6 not', ev2.some(e => e.type === 'class' && e.date === '2027-01-13') && !ev2.some(e => e.type === 'class' && e.date === '2027-01-06'));
  await p.shot('06-calendar-month-even'); await p.close();
  // teacher: proposed + draft preview
  p = await mk(b); await p.go('#/calendar', D);
  await p.locator('[data-cal-proposed]').check(); await p.waitForTimeout(500);
  ok('Teacher view can include proposed grading (labelled Proposed)', await p.locator('.cal-ev.is-proposed').count() >= 1);
  await p.go('#/teacher/week/1', D);
  await p.locator('[data-ck-approve="u1-reading-check"]').click(); await p.waitForTimeout(500);
  await p.locator('[data-ck-calprev]').click(); await p.waitForTimeout(2500); await p.waitForSelector('[data-speakup-ready]', { state: 'attached' }); await p.waitForTimeout(800);
  const pev = await p.evaluate(() => SLCalendar.events().find(e => e.id === 'assess-u1-reading-check'));
  ok('Instructor preview: a drafted approval appears on the student calendar before publishing', pev && pev.graded.status === 'approved' && /#\/calendar/.test(p.url()), JSON.stringify(pev && pev.graded));
  ok('Draft preview is announced', /unpublished drafts/i.test(await p.locator('body').innerText()));
  await p.shot('07-calendar-teacher-draft-preview');
  await p.evaluate(() => { localStorage.removeItem('speakup-teacher-checklist-v1'); localStorage.removeItem('speakup-teacher-preview'); });
  await p.close();
  // Spanish dark + sizes
  p = await mk(b, { es: true, theme: 'dark' }); await p.go('#/calendar', D);
  ok('Spanish calendar', /Calendario/.test(await p.locator('#sl2 h1').innerText()) && /enero de 2027/i.test(await p.locator('#calTitle').innerText()) && /lunes/i.test(await p.locator('.cal-grid thead').innerText()));
  await p.shot('08-calendar-spanish-dark'); await p.locator('[data-cal-view="week"]').click(); await p.waitForTimeout(300); await p.shot('09-calendar-week-spanish-dark'); await p.close();
  for (const [w, h] of [[1280, 720], [683, 384]]) { p = await mk(b, { vw: w, vh: h }); await p.go('#/calendar', D);
    ok(`${w}×${h}: no horizontal page scroll`, !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
    await p.shot(`1${w === 1280 ? 0 : 1}-calendar-${w}x${h}`); await p.close(); }
  // keyboard-only: tab to a filter and toggle with Enter
  p = await mk(b); await p.go('#/calendar', D);
  await p.locator('[data-cal-filter="speech"]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  ok('Keyboard toggles filters', await p.locator('[data-cal-filter="speech"]').getAttribute('aria-pressed') === 'false');
  await p.close();
  console.log(out.join('\n')); console.log(`${out.filter(x => x.startsWith('PASS')).length} passed, ${out.filter(x => x.startsWith('FAIL')).length} failed`);
  await b.close();
})();
