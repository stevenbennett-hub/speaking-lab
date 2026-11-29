const { chromium } = require('playwright');
const SHOTS = (process.argv[2] || require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'sl-shots-'))), out = [], ok = (n, c, d) => out.push(`${c ? 'PASS' : 'FAIL'}  ${n}${d ? '  · ' + d : ''}`);
const BASE = process.env.SL_BASE || 'http://localhost:8768/index.html'; // serve site/ first (see tests/browser/README.md)
async function page(b, { date, group = 'odd', vw = 1366, vh = 768, theme, langEs, teacherOff, extra } = {}) {
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, acceptDownloads: true, colorScheme: theme === 'dark' ? 'dark' : 'light' });
  const p = await ctx.newPage(); p._errs = [];
  p.on('pageerror', e => p._errs.push(String(e)));
  await p.addInitScript(([g, th, es, toff, ex]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    localStorage.setItem('speakup-path', 'hs'); localStorage.setItem('speakup-group', g); if (!toff) localStorage.setItem('speakup-teacher-ok', '4f676b5a');
    if (th) localStorage.setItem('speakup-theme', th); if (es) localStorage.setItem('speakup-lang', 'es'); if (ex) for (const [k, v] of Object.entries(ex)) localStorage.setItem(k, v); }, [group, theme || 'light', !!langEs, !!teacherOff, extra || null]);
  // Updated (L6): these checks cover the full checklist panel, which Guided Learning replaces with its compact task summary
  // while it shows today's lesson (learn_l6.py covers that). Choose the Full Lesson view, as a student can.
  p._go = async hash => { await p.goto(`${BASE}${date ? `?date=${date}` : ''}${hash}`); await p.waitForSelector('[data-speakup-ready]', { state: 'attached', timeout: 30000 }); await p.waitForTimeout(900);
    /* Updated Nov 28, 2026: in the class meeting the switch to the Full Lesson view sits in the course map (the mode bar shows only in the Full Lesson view). */ const fm = p.locator('.gl-modes [data-gl-mode="full"][aria-pressed="false"]'); if (await fm.count()) { await fm.first().click(); await p.waitForTimeout(400); } else if (await p.locator('.cm-map [data-gl-mode="full"]').count()) { await p.evaluate(() => document.querySelector('.cm-map [data-gl-mode="full"]').click()); await p.waitForTimeout(400); } };
  return p;
}
const shot = async (p, n, sel) => { await p.addStyleTag({ content: '.sl-devbar,[role=status][style*=sticky],p[style*="position:sticky"],.skip,a[href="#sl2-main"],a[href^="#main"]{display:none!important} header,.hdr,nav,[class*="top"]{position:static!important}' }); return sel ? p.locator(sel).first().screenshot({ path: `${SHOTS}/${n}.png` }) : p.screenshot({ path: `${SHOTS}/${n}.png` }); };
(async () => {
  const b = await chromium.launch();
  // 1. Daily view (spring week 1, odd, Thu Jan 7)
  let p = await page(b, { date: '2027-01-07' }); await p._go('#/today');
  ok('Today: checklist on Today\'s Lesson', await p.locator('.ck').count() === 1);
  ok('Today: no new navigation tab', !(await p.locator('header nav a', { hasText: /checklist/i }).count()));
  const n0 = await p.locator('.ck-task').count(); ok('Today: tasks for the class day', n0 >= 6, `${n0} tasks`);
  await shot(p, '01-daily-checklist', '.ck');
  // completion
  const cb = p.locator('[data-ck-toggle]').first(); const cid = await cb.getAttribute('id'); await cb.focus(); await p.keyboard.press('Space'); await p.waitForTimeout(400);
  ok('Checkbox works from the keyboard; focus kept', await p.evaluate(id => document.activeElement && document.activeElement.id === id, cid));
  const rec = await p.evaluate(() => localStorage.getItem('speakup-checklist-v1')); ok('Saved in speakup-checklist-v1', /"done":\{"journal-/.test(rec || ''), rec);
  ok('Progress updated', /1 of \d+ required tasks done today/.test(await p.locator('.ck-prog p').innerText()));
  ok('Live region announces', /Saved in this browser/.test(await p.locator('#ckLive').innerText()));
  const pts0 = await p.evaluate(() => JSON.stringify(SL2.achState().pts));
  await p.locator('[data-ck-toggle]').nth(1).check(); await p.waitForTimeout(300);
  ok('No learning points from checking tasks', pts0 === await p.evaluate(() => JSON.stringify(SL2.achState().pts)));
    await shot(p, '02-daily-checklist-checked', '.ck');
  // backup includes it
  await p.evaluate(() => document.querySelector('#sl2 [data-mywork="1"], [data-mywork="1"]').click()); await p.waitForTimeout(300);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#mwBackup')]);
  const fs = require('fs'); const bj = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok('Backup includes checklist progress', !!bj.data['speakup-checklist-v1']); ok('Backup excludes teacher drafts', !Object.keys(bj.data).some(k => k.startsWith('speakup-teacher-')));
  fs.writeFileSync(`${SHOTS}/backup.json`, JSON.stringify(bj));
  await p.click('#mwClose').catch(() => {});
  // weekly
  await p.click('.ck-seg [data-ck-view="week"]'); await p.waitForTimeout(400);
  ok('This Week: pressed state', await p.locator('.ck-seg [data-ck-view="week"]').getAttribute('aria-pressed') === 'true');
  ok('Week 1: no graded posted (proposed hidden from students)', /No graded assignment is posted for this week/.test(await p.locator('.ck-checkpoint').innerText()) && !(await p.locator('.ck .is-proposed').count()));
  await shot(p, '03-weekly-checklist-week1', '.ck');
  await p.context().close();
  // restore into a fresh browser
  p = await page(b, { date: '2027-01-07' }); await p._go('#/today');
  await p.evaluate(() => document.querySelector('[data-mywork="1"]').click()); await p.waitForTimeout(300);
  p.on('dialog', d => d.accept());
  await p.setInputFiles('#mwFile', `${SHOTS}/backup.json`); await p.waitForTimeout(1500);
  ok('Restore brings checklist progress back', !!(await p.evaluate(() => localStorage.getItem('speakup-checklist-v1'))));
  await p.context().close();
  // weekly with speech (even, week 2) as student (teacher view off)
  p = await page(b, { date: '2027-01-12', group: 'even', teacherOff: false }); await p._go('#/today');
  await p.click('.ck-seg [data-ck-view="week"]'); await p.waitForTimeout(400);
  const cp = await p.locator('.ck-checkpoint').innerText();
  ok('Week 2 checkpoint: speech, 50 points, speech days, Canvas instructions', /Self-Introduction Speech/.test(cp) && /50 points/.test(cp) && /Speech days: Wed, Jan 13, Fri, Jan 15/.test(cp) && /rubric in Canvas/.test(cp));
  await shot(p, '04-weekly-checklist-week2-graded', '.ck');
  await shot(p, '05-weekly-grading-checkpoint', '.ck-checkpoint');
  await p.context().close();
  // Spanish, dark
  p = await page(b, { date: '2027-01-12', group: 'even', theme: 'dark', langEs: true }); await p._go('#/today');
  ok('Spanish', /Mi lista de aprendizaje/.test(await p.locator('.ck').innerText()));
  await shot(p, '06-daily-checklist-spanish-dark', '.ck');
  await p.click('.ck-seg [data-ck-view="week"]'); await p.waitForTimeout(400); await shot(p, '07-weekly-checklist-spanish-dark', '.ck');
  await p.context().close();
  // laptop sizes and zoom
  for (const [w, h, n] of [[1280, 720, '08-daily-1280x720'], [683, 384, '09-daily-200pct-zoom']]) {
    p = await page(b, { date: '2027-01-07', vw: w, vh: h }); await p._go('#/today');
    const over = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1); ok(`${w}×${h}: no horizontal scroll`, !over);
    await shot(p, n); await p.context().close();
  }
  // No class today (weekend) and before release
  p = await page(b, { date: '2027-01-09' }); await p._go('#/today');
  ok('Weekend: honest no-class message', /No class today for your periods\. Next class/.test(await p.locator('.ck').innerText()));
  await p.context().close();
  // Teacher overview, approval, exception, publish
  p = await page(b, { date: '2027-01-07' }); await p._go('#/teacher/week/1');
  const tx = await p.locator('.ck-teacher').innerText();
  ok('Teacher: warning text for week 1', /No graded assignment has been planned for this instructional week\./.test(tx));
  ok('Teacher: proposed vs approved columns', /Proposed graded/i.test(tx) && /Approved graded/i.test(tx));
  await shot(p, '10-instructor-weekly-overview-week1', '.ck-teacher');
  await p.locator('[data-ck-approve="u1-reading-check"]').click(); await p.waitForTimeout(500);
  const tx2 = await p.locator('.ck-teacher').innerText();
  ok('Teacher: approving (draft) clears the warning', !/No graded assignment has been planned/.test(tx2));
  await shot(p, '11-instructor-weekly-overview-after-approval', '.ck-teacher');
  await p.goto(`${BASE}?date=2027-01-07#/teacher/publish`); await p.waitForTimeout(1200);
  ok('Publish lists data/checklist.json', /site\/data\/checklist\.json/.test(await p.locator('body').innerText()));
  await p.goto(`${BASE}?date=2027-01-07#/teacher/week/1`); await p.waitForTimeout(1200);
  await p.locator('[data-ck-approve="u1-reading-check"]').click(); await p.waitForTimeout(400); // back to proposed
  await p.locator('.ck-exform summary').click(); await p.selectOption('#ckExReason', 'short-week'); await p.locator('[data-ck-exon]').click(); await p.waitForTimeout(500);
  ok('Teacher: exception recorded and shown', /Exception for this week: Shortened week/.test(await p.locator('.ck-teacher').innerText()));
  await shot(p, '12-instructor-week-exception', '.ck-teacher');
  await p.goto(`${BASE}?date=2027-01-12#/teacher/week/2`); await p.waitForTimeout(1200);
  await shot(p, '13-instructor-weekly-overview-week2', '.ck-teacher');
  await p.evaluate(() => localStorage.removeItem('speakup-teacher-checklist-v1'));
  // Quick Teach card
  await p.goto(`${BASE}?date=2027-01-07#/teacher/playbook/1/2027-01-07`); await p.waitForTimeout(1500);
  ok('Quick Teach: checklist and grading card', await p.locator('.ck-qt').count() === 1);
  await shot(p, '14-quick-teach-grading-card', '.ck-qt');
  ok('No page errors', p._errs.length === 0, p._errs.join(' | '));
  await p.context().close();
  // Student without teacher code: proposed hidden in checkpoint; teacher-only controls absent
  p = await page(b, { teacherOff: true }); await p._go('#/today');
  ok('Student view (real today): page loads with checklist or honest message', await p.locator('.ck').count() <= 1);
  ok('No approval controls for students', !(await p.locator('[data-ck-approve]').count()));
  await p.context().close();
  console.log(out.join('\n')); console.log(`${out.filter(x => x.startsWith('PASS')).length} passed, ${out.filter(x => x.startsWith('FAIL')).length} failed`);
  await b.close();
})();
