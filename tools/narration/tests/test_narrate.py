"""C10.1 narration toolkit tests: ChatGPT's 12 offline tests (adapted to read the repository's authoritative inventory instead of
the C6/C7 snapshot) plus Claude's integration tests against the current build. No network: every provider call is mocked."""
import copy, csv, io, json, os, shutil, subprocess, sys, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import narrate as n

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
INV = REPO / 'docs/learn/narration/narration-inventory.csv'
DAILY = REPO / 'docs/learn/narration/narration-daily-inventory.csv'  # C10.2


class Toolkit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Updated (C10.2): the repository inventory is the lesson list plus the daily-lesson list (fresh_inventory reads both).
        cls.all = n.inventory(INV) + n.inventory(DAILY)
        cls.rows = [r for r in n.inventory(INV) if not r['id'].split(':')[1].startswith('x-')]  # core (the supplied tests used the C6/C7 core snapshot)
        cls.p = n.profile(ROOT / 'profile.example.json'); cls.p['voices'] = {'en': 'test_en', 'es': 'test_es'}
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / 'test.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.3', '-c:a', 'libmp3lame', str(f)], check=True); cls.audio = f.read_bytes()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup); self.work = Path(self.tmp.name) / 'work'; self.db = n.connect(self.work); self.addCleanup(self.db.close)
        self.plan = n.make_plan(self.rows, self.p, 'pilot', 'both'); self.plan['items'] = self.plan['items'][:2]

    # ---- the supplied tests (counts updated: C8/C9 changed 12 core scripts, net -25 characters; no core id added or removed) ----
    def test_inventory(self):
        self.assertEqual(len(self.rows), 1750); self.assertEqual(sum(len(r['script']) for r in self.rows), 330024)  # updated Nov 28, 2026 (Module 1 redesign): + the draft w01d1 objective check (EN, ES); c03 without the phone sentence; the goals step's new wording; earlier 1,748 / 329,570.  # updated (C10.3): speakable scripts (bold marks dropped, ranges read as 1 to 2): was 329,658
        self.assertEqual(len(n.select(self.rows, 'pilot', 'both')), 12)
        self.assertEqual(sum(len(n.select(self.rows, f'u{i}', 'both')) for i in range(1, 7)), 1750)
    def test_duplicate(self):
        text = INV.read_text(); first = next(csv.DictReader(io.StringIO(text))); self.assertRaises(n.Stop, n.parse_inventory, text + n.csv_bytes([first], n.FIELDS).decode('utf-8-sig').split('\n', 1)[1])
    def test_path_rejected(self):
        r = dict(self.rows[0], state='missing', path='../bad.mp3'); self.assertRaises(n.Stop, n.parse_inventory, n.csv_bytes([r], n.FIELDS).decode('utf-8-sig'))
    def test_fingerprint(self):
        r = self.rows[0]; p = copy.deepcopy(self.p); p['voices']['en'] = 'other'; self.assertNotEqual(n.fingerprint(r, self.p), n.fingerprint(r, p)); self.assertNotEqual(n.fingerprint(r, self.p), n.fingerprint(dict(r, script=r['script'] + '!'), self.p))
    def test_plan_changed(self):
        with patch.object(n, 'fresh_inventory', return_value=self.rows):
            self.assertRaises(n.Stop, n.verify_plan, self.plan, Path('/tmp/example'))
            valid = n.make_plan(self.rows, self.p, 'pilot', 'both'); n.verify_plan(valid, Path('/tmp/example'))
    def test_budget_before_request(self):
        calls = []; self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 1, 'fake', lambda *x: calls.append(x)); self.assertEqual(calls, []); self.assertEqual(n.spent(self.db), 0)
    def test_resume(self):
        calls = []
        def fake(*x): calls.append(x); return self.audio
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', fake); self.assertEqual(len(calls), 2)
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', fake); self.assertEqual(len(calls), 2)
        self.assertEqual(n.spent(self.db), sum(i['estimated_credits'] for i in self.plan['items']))
    def test_uncertain_no_retry(self):
        calls = []
        def fake(*x): calls.append(x); raise TimeoutError()
        for _ in range(2): self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 10000, 'fake', fake)
        self.assertEqual(len(calls), 1); self.assertGreater(n.spent(self.db), 0)
    def test_corrupt_recording_blocks(self):
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
        n.audio_path(self.work, self.plan['items'][0]['key']).write_bytes(b'corrupt')
        self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
    def test_existing_repository_audio_blocks_generation(self):
        repo = Path(self.tmp.name) / 'repo'; n.write_json(repo / 'site/data/narration.json', {'schema': 1, 'items': {}})
        n.check_repo_recordings(self.plan, self.work, self.db, repo)
        item = self.plan['items'][0]; n.atomic(repo / item['path'], self.audio)
        self.assertRaises(n.Stop, n.check_repo_recordings, self.plan, self.work, self.db, repo)
        self.assertEqual(n.spent(self.db), 0)
    def test_invalid_profile_blocks(self):
        plan = n.make_plan(self.rows, self.p, 'pilot', 'both'); plan['profile']['output_format'] = 'invalid'
        self.assertRaises(n.Stop, n.verify_plan, plan, Path('/tmp/example'))
    def test_review_and_export(self):
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
        rows = n.review_rows(self.plan, self.work, self.db); review = self.work / 'review.csv'; fields = ['id', 'language', 'revision', 'key', 'audio_sha256', 'local_audio', 'script', 'approved', 'reviewer', 'notes']
        n.atomic(review, n.csv_bytes(rows, fields)); self.assertRaises(n.Stop, n.approved_rows, self.plan, review, self.work, self.db)
        rows[0]['approved'] = 'yes'; rows[0]['reviewer'] = 'Test'; n.atomic(review, n.csv_bytes(rows, fields)); self.assertEqual(len(n.approved_rows(self.plan, review, self.work, self.db)), 1)
        repo = Path(self.tmp.name) / 'repo'; n.write_json(repo / 'site/data/narration.json', {'schema': 1, 'items': {}}); out = Path(self.tmp.name) / 'export'
        n.export_overlay(self.plan, review, self.work, self.db, repo, out); self.assertTrue((out / self.plan['items'][0]['path']).exists()); self.assertEqual(json.loads((repo / 'site/data/narration.json').read_text())['items'], {})
        self.assertEqual(len(json.loads((out / 'site/data/narration.json').read_text())['items']), 1)
        rows[0]['script'] += 'changed'; n.atomic(review, n.csv_bytes(rows, fields)); self.assertRaises(n.Stop, n.approved_rows, self.plan, review, self.work, self.db)

    # ---- C10.1 integration tests (Claude) ----
    def test_repository_inventory_is_current_and_complete(self):
        fresh = n.fresh_inventory(REPO)
        self.assertEqual(n.inventory_digest(fresh), n.inventory_digest(self.all), 'the committed inventory is the validator output')
        # Updated (C10.2): 1,920 lesson rows + 810 daily-lesson rows; the core, extended and pilot selections are unchanged.
        self.assertEqual(len(fresh), 1922 + 810); self.assertEqual(len(n.select(fresh, 'extended', 'both')), 172); self.assertEqual(len(n.select(fresh, 'core', 'both')), 1750)  # updated Nov 28, 2026 (Module 1 redesign): + the draft w01d1 objective check (EN, ES); c03 without the phone sentence; the goals step's new wording
        for r in fresh: self.assertEqual(r['path'], 'site/media/narration/' + r['id'].replace(':', '/') + '.' + r['language'] + '.mp3')
        pil = n.select(fresh, 'pilot', 'both'); self.assertEqual({r['id'] for r in pil}, n.PILOT); self.assertEqual(sum(len(r['script']) for r in pil), 2721)
        self.assertEqual({r['language'] for r in pil}, {'en', 'es'})
    def test_models_rates_and_deprecations(self):
        p = copy.deepcopy(self.p); p['model_id'] = 'eleven_flash_v2_5'; p['estimated_credits_per_character'] = {'en': '0.5', 'es': '0.5'}
        self.assertEqual(n.make_plan(self.rows, p, 'pilot', 'both')['items'][0]['estimated_credits'], (len(n.select(self.rows, 'pilot', 'both')[0]['script']) + 1) // 2)
        p['model_id'] = 'eleven_multilingual_v2'; self.assertRaises(n.Stop, n.validate_profile, p)  # 0.5 is below v2's published 1 credit
        p['model_id'] = 'eleven_turbo_v2_5'; self.assertRaises(n.Stop, n.validate_profile, p)
        p['model_id'] = 'eleven_v3'; p['estimated_credits_per_character'] = {'en': '1', 'es': '1'}; n.validate_profile(p)
        long = dict(self.rows[0], script='x' * 5001); self.assertRaises(n.Stop, n.make_plan, [long], p, self.rows[0]['id'].split(':')[1], 'both')
    def test_language_code_only_where_supported(self):
        sent = []
        class Resp:
            headers = type('H', (), {'get_content_type': lambda self: 'audio/mpeg'})()
            def __enter__(s): return s
            def __exit__(s, *a): return False
            def read(s, n=None): return b'ID3'
        class Op:
            def open(s, req, timeout): sent.append(json.loads(req.data)); self.assertNotIn('xi-api-key=', req.full_url); return Resp()
        item = n.make_plan(self.rows, self.p, 'pilot', 'both')['items'][0]
        with patch.object(n, 'build_opener', return_value=Op()):
            n.fetch_audio(item, self.p, 'secret'); p = copy.deepcopy(self.p); p['model_id'] = 'eleven_flash_v2_5'; p['estimated_credits_per_character'] = {'en': '0.5', 'es': '0.5'}; n.fetch_audio(item, p, 'secret')
        self.assertNotIn('language_code', sent[0]); self.assertEqual(sent[1]['language_code'], item['language'])
    def test_http_error_recorded_without_body(self):
        def fake(*x): raise HTTPError('https://api.elevenlabs.io/', 422, 'secret body text', {}, None)
        self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 10000, 'fake', fake)
        self.assertEqual(self.db.execute('SELECT status, note FROM attempts').fetchone(), ('uncertain', 'HTTPError 422'))
    def test_allocations_ledger_across_months(self):
        calls = []
        def fake(*x): calls.append(x); return self.audio
        self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 1000, 'k', fake, True)  # nothing authorized yet
        self.assertEqual(calls, [])
        self.db.execute("INSERT INTO allocations(credits,verified_balance,period,authorized_by) VALUES(900,415870,'2026-11','Mr. Bennett')"); self.db.commit()
        self.assertRaises(n.Stop, n.run_batch, self.plan, self.work, self.db, 1000, 'k', fake, True)  # cap above the authorized 900
        n.run_batch(self.plan, self.work, self.db, 900, 'k', fake, True); self.assertEqual(len(calls), 2)
        # A new month adds an allocation; the ledger (and its reservations) carries over in the same workspace.
        self.db.execute("INSERT INTO allocations(credits,verified_balance,period,authorized_by) VALUES(400,600000,'2026-12','Mr. Bennett')"); self.db.commit()
        self.assertEqual(n.authorized(self.db), 1300); self.assertEqual(n.spent(self.db), sum(i['estimated_credits'] for i in self.plan['items']))
    def test_export_merges_into_a_copy_and_production_filters_it(self):
        # Updated (C10.3): the site manifest names the approved narrators, so the export uses the production profile
        # (Adam and Marto, Multilingual v2, the approved settings); test_export_refuses_other_voices covers the rest.
        prod = n.profile(ROOT / 'profiles/production-multilingual-v2.json')
        self.plan = n.make_plan(self.rows, prod, 'pilot', 'both'); self.plan['items'] = self.plan['items'][:2]
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
        rows = n.review_rows(self.plan, self.work, self.db); review = self.work / 'review.csv'
        for r in rows: r['approved'] = 'yes'; r['reviewer'] = 'Mr. Bennett (test)'
        n.atomic(review, n.csv_bytes(rows, ['id', 'language', 'revision', 'key', 'audio_sha256', 'local_audio', 'script', 'approved', 'reviewer', 'notes']))
        with patch.object(n, 'fresh_inventory', return_value=self.rows):
            plan = n.make_plan(self.rows, self.p, 'pilot', 'both'); plan['items'] = self.plan['items']
        out = Path(self.tmp.name) / 'overlay'; n.export_overlay(self.plan, review, self.work, self.db, REPO, out)
        site = Path(self.tmp.name) / 'site'; shutil.copytree(REPO / 'site', site)
        shutil.copytree(out / 'site', site, dirs_exist_ok=True)
        N = json.loads((site / 'data/narration.json').read_text()); self.assertEqual(len(N['items']), 1)
        it = self.plan['items']; ch = lambda k: len(it[k]['script'])
        self.assertEqual(N['items'][it[0]['id']], {
            'en': {'present': True, 'reviewed': True, 'rev': it[0]['revision'], 'voice': 's3TPKV1kjDlVtZbl4Ksh', 'model': 'eleven_multilingual_v2', 'settings': 'en-2026-11-26', 'chars': ch(0), 'credits': ch(0), 'recorded': N['items'][it[0]['id']]['en']['recorded']},
            'es': {'present': True, 'reviewed': True, 'rev': it[1]['revision'], 'voice': 'ojGau167OE7nUATM1xDa', 'model': 'eleven_multilingual_v2', 'settings': 'es-2026-11-26', 'chars': ch(1), 'credits': ch(1), 'recorded': N['items'][it[0]['id']]['es']['recorded']}})
        # The site's own validator accepts the merged manifest, and the production filter leaves the recordings of a draft lesson out.
        check = subprocess.run(['node', '--input-type=module', '-e', f"""
import {{ C, readJson, lessons, journals, units }} from '{REPO}/tests/tools/learn-lib.mjs';
import {{ readdirSync, existsSync }} from 'node:fs';
const S = '{site}', learn = {{}}; for (const f of readdirSync(S + '/data/learn')) if (/^(u|x)/.test(f)) learn[f.slice(0, -5)] = readJson(S + '/data/learn/' + f);
const N = readJson(S + '/data/narration.json'), d = {{ lessons, journals, units: units.units, learn, objchecks: readJson(S + '/data/learn/objective-checks.json'), narration: N, expect: C.EXPECT }};
const v = C.validateNarration(N, d, {{ mediaExists: p => existsSync(S + '/' + p) }});
console.log(JSON.stringify({{ errors: v.errors, state: C.audioState('{self.plan['items'][0]['id']}', 'en', d, {{}}).state }}));"""], capture_output=True, text=True, check=True)
        res = json.loads(check.stdout); self.assertEqual(res['errors'], []); self.assertEqual(res['state'], 'ok')
        art = Path(self.tmp.name) / '_site'
        subprocess.run(['node', str(REPO / 'tests/tools/learn-prod-filter.mjs'), str(site), str(art)], check=True, capture_output=True)
        self.assertEqual(json.loads((art / 'data/narration.json').read_text())['items'], {}, 'recordings of a draft lesson never reach production')
        self.assertFalse((art / 'media/narration').exists() and any((art / 'media/narration').rglob('*.mp3')))
        self.assertEqual(json.loads((REPO / 'site/data/narration.json').read_text())['items'], {}, 'the repository is unchanged')
    def test_no_secret_or_audio_in_repository(self):
        # C10.4: a development package is a git archive with no .git folder; there, check every file in the copy instead.
        if (REPO / '.git').exists(): tracked = subprocess.run(['git', 'ls-files'], cwd=REPO, capture_output=True, text=True, check=True).stdout.split('\n')
        else: tracked = [str(f.relative_to(REPO)) for f in REPO.rglob('*') if f.is_file()]
        self.assertFalse([f for f in tracked if f.endswith(('.sqlite', '.mp3')) and 'narration' in f or f.endswith('profile.local.json') or f.endswith('.env')])
        src = (ROOT / 'narrate.py').read_text(); self.assertIn("os.environ.get('ELEVENLABS_API_KEY')", src); self.assertNotIn('xi-api-key=', src)

    # ---- C10.2 (Claude): probe, daily scope, reconciliation and the comparison pack ----
    def test_probe_and_daily_scopes(self):
        probe = n.select(self.all, 'pilot-probe', 'both'); self.assertEqual([(r['id'], r['language']) for r in probe], [n.PROBE]); self.assertEqual(len(probe[0]['script']), 14)
        daily = n.select(self.all, 'daily', 'both'); self.assertEqual(len(daily), 810); self.assertEqual(sum(len(r["script"]) for r in daily), 75864)  # updated Nov 28, 2026 (Module 1 redesign): + the draft w01d1 objective check (EN, ES); c03 without the phone sentence; the goals step's new wording; was 75,833  # updated (C10.3): speakable scripts; was 74,439. (C10.4): blanks read "espacio en blanco"
        self.assertEqual({r['id'].split(':')[0] for r in daily}, {'day', 'journal', 'stage'})
        self.assertFalse([r for r in n.select(self.all, 'core', 'both') if r['id'].split(':')[0] in n.DAILY_NS])
        self.assertFalse(n.select(self.all, 'u1', 'both') != n.select(self.rows, 'u1', 'both'), 'unit scopes never pick up daily rows')
        self.assertTrue(all('___' not in r['script'] for r in daily), 'sentence-starter blanks are read as a word')
    def test_reconciliation_blocks_when_provider_charged_more(self):
        self.db.execute("INSERT INTO allocations(credits,verified_balance,period,authorized_by) VALUES(5000,415870,'2026-11','Test')"); self.db.commit()
        calls = []
        def fake(*x): calls.append(x); return self.audio
        p = copy.deepcopy(self.p); p['model_id'] = 'eleven_flash_v2_5'; p['estimated_credits_per_character'] = {'en': '0.5', 'es': '0.5'}
        probe = n.make_plan(self.all, p, 'pilot-probe', 'both'); n.run_batch(probe, self.work, self.db, 5000, 'fake', fake, require_allocation=True)
        self.assertEqual(n.spent(self.db), 7); self.assertEqual(len(calls), 1)
        # The account shows 14 credits used, not 7: the real rate is higher than the profile, so the next batch is refused.
        self.db.execute("INSERT INTO reconciliations(period,balance) VALUES('2026-11',415856)"); self.db.commit(); self.assertEqual(n.observed(self.db), 14)
        rest = n.make_plan(self.all, p, 'pilot', 'both'); self.assertRaises(n.Stop, n.run_batch, rest, self.work, self.db, 5000, 'fake', fake, True); self.assertEqual(len(calls), 1)
        # A matching reading (7) lets it continue.
        self.db.execute("INSERT INTO reconciliations(period,balance) VALUES('2026-11',415863)"); self.db.commit(); self.assertEqual(n.observed(self.db), 7)
        n.run_batch(rest, self.work, self.db, 5000, 'fake', fake, True); self.assertEqual(len(calls), 12)
    def test_pilot_pack_for_the_comparison_page(self):
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
        out = Path(self.tmp.name) / 'packs'; n.pilot_pack(self.plan, self.work, self.db, out, 'multilingual-v2')
        pack = json.loads((out / 'multilingual-v2/pack.json').read_text()); self.assertEqual(len(pack['items']), 2)
        for it in pack['items']:
            self.assertEqual((out / 'multilingual-v2' / it['file']).read_bytes(), self.audio); self.assertRegex(it['file'], r'^[a-z0-9_.-]+\.(en|es)\.mp3$')
        self.assertRaises(n.Stop, n.pilot_pack, self.plan, self.work, self.db, out, 'multilingual-v2')  # never overwrites
        self.assertRaises(n.Stop, n.pilot_pack, self.plan, self.work, self.db, out, '../x')

    # ---- C10.3 (Claude): approved narrators, per-narrator settings, whole-unit scopes ----
    def test_production_profile_is_the_approved_narrators(self):
        prod = n.profile(ROOT / 'profiles/production-multilingual-v2.json')
        M = json.loads((REPO / 'site/data/narration.json').read_text())['production']
        self.assertEqual(prod['model_id'], M['model'])
        for lg in ('en', 'es'):
            nar = M['narrators'][lg]
            self.assertEqual(prod['voices'][lg], nar['voice']); self.assertEqual(prod['settings_id'][lg], nar['settings'])
            self.assertEqual(n.settings_for(prod, lg), M['settings'][nar['settings']])
        self.assertEqual(sorted(p.name for p in (ROOT / 'profiles').glob('*.json')), ['production-multilingual-v2.json'], 'no proposed Carolyn/Alma profiles')
        # Per-narrator settings change only that language's fingerprints (one script is recorded once per voice and settings).
        r_en = next(r for r in self.rows if r['language'] == 'en'); r_es = next(r for r in self.rows if r['language'] == 'es')
        alt = copy.deepcopy(prod); alt['voice_settings']['es']['speed'] = 0.9
        self.assertEqual(n.fingerprint(r_en, prod), n.fingerprint(r_en, alt)); self.assertNotEqual(n.fingerprint(r_es, prod), n.fingerprint(r_es, alt))
    def test_export_refuses_other_voices(self):
        n.run_batch(self.plan, self.work, self.db, 10000, 'fake', lambda *x: self.audio)
        rows = n.review_rows(self.plan, self.work, self.db); review = self.work / 'review.csv'
        for r in rows: r['approved'] = 'yes'; r['reviewer'] = 'Test'
        n.atomic(review, n.csv_bytes(rows, ['id', 'language', 'revision', 'key', 'audio_sha256', 'local_audio', 'script', 'approved', 'reviewer', 'notes']))
        with self.assertRaisesRegex(n.Stop, 'not the approved narrator'): n.export_overlay(self.plan, review, self.work, self.db, REPO, Path(self.tmp.name) / 'x')
    def test_whole_unit_scopes_cover_everything_once(self):
        units = {u: n.select(self.all, u + '-all', 'both') for u in ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']}
        ch = lambda X: sum(len(r['script']) for r in X)
        self.assertEqual((len(units['u1']), ch(units['u1'])), (408, 66697))  # updated Nov 28, 2026 (Module 1 redesign): + the draft w01d1 objective check (EN, ES); c03 without the phone sentence; the goals step's new wording; the 406 recordings (66,212 characters) are unchanged  # C10.3 Unit 1 complete, speakable scripts; C10.4: "espacio en blanco" (+300)
        self.assertEqual(ch([r for r in units['u1'] if r['language'] == 'en']), 31476); self.assertEqual(ch([r for r in units['u1'] if r['language'] == 'es']), 35221)
        keys = [(r['id'], r['language']) for X in units.values() for r in X] + [(r['id'], r['language']) for r in n.select(self.all, 'extended', 'both')]
        self.assertEqual(len(keys), len(set(keys))); self.assertEqual(len(keys), len(self.all))
        self.assertTrue(all(r['id'].split(':')[0] != 'stage' for u in ['u2', 'u3', 'u4', 'u5', 'u6'] for r in units[u]), 'shared step descriptions are recorded once, with Unit 1')


if __name__ == '__main__': unittest.main()
