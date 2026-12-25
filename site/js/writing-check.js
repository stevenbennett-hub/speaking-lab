/* One writing check for the six modules.
   It asks only what a page can honestly judge: did the student add something of their own,
   and does it fit the task (a question, a short label or a response)? Teachers judge quality.
   - Any language. No minimum word count.
   - Prompts, sentence starters and character lines are never credited when copied on their own.
     The same words inside a student's sentence, or quoted beside it, stay untouched.
   - kind: 'question' | 'response' | 'label'
   - reason: blank | unfinished | copied | filler | duplicate | question | detail | moment */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SLWriting = api;
})(typeof window !== 'undefined' ? window : globalThis, function (w) {
  'use strict';
  const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}]/u;
  // Compare without case, Latin accents, apostrophes or punctuation. The student's text is never changed.
  const plain = x => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/[’'ʼ]/g, '');
  const tokens = x => plain(x).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) || [];
  const bare = x => tokens(x).join(' ');
  const sentences = x => String(x ?? '').split(/[.!?؟。！？။។༎।\n]+/u).map(y => y.trim()).filter(y => tokens(y).length);

  const VAGUE = new Set(['ok', 'okay', 'k', 'test', 'testing', 'abc', 'blah', 'yes', 'yeah', 'yep', 'no', 'nope', 'nah', 'si', 'idk', 'idc', 'dunno', 'nothing', 'nada', 'none', 'na', 'whatever', 'stuff', 'hola', 'hi', 'hello', 'lol', 'lorem', 'ipsum', 'xd', 'jaja', 'haha'].map(plain));
  const EMPTY = new Set(['i dont know', 'i do not know', 'dont know', 'not sure', 'im not sure', 'no idea', 'i have no idea', 'n a', 'no se', 'no lo se', 'no se que poner', 'ni idea', 'no tengo idea', 'je ne sais pas', 'nao sei', 'sijui', 'لا أعرف', 'لا اعرف', '不知道', '我不知道', 'မသိဘူး', 'ບໍ່ຮູ້'].map(bare));
  // Only lists of nothing but colors or numbers, such as “blue green purple.”
  const LIST = new Set(('red blue green yellow purple orange pink black white brown gray grey rojo azul verde amarillo amarilla morado morada naranja rosa rosado negro negra blanco blanca cafe gris marron ' +
    'one two three four five six seven eight nine ten uno dos tres cuatro cinco seis siete ocho nueve diez').split(' '));
  const ASKS = new Set(('why what when where who whom whose which how whats whys hows ' +
    'que por quien quienes cual cuales cuando donde adonde como cuanto cuanta cuantos cuantas ' +
    'pourquoi quoi quand comment qui quel quelle onde quem qual quando kwa nini nani lini wapi vipi je').split(' '));
  const OPENS = new Set('did do does is are was were can could would will should have has may might est'.split(' ')); // only at the start: “Did you…”
  const REQUEST = /\b(ask(ed)?|asking|question|tell|told|explain|describe|show|pregunt\p{L}*|cuent\p{L}*|dime|explic\p{L}*|describ\p{L}*|muestr\p{L}*)\b/u;
  const MARK = /[?¿؟？;՞⸮]/u;

  const mash = x => /asdf|qwert|zxcv|hjkl|lorem ipsum/i.test(x);
  const sameLetter = token => token.length > 1 && /^(.)\1+$/u.test(token) && !/^\p{N}+$/u.test(token);
  const junk = token => VAGUE.has(token) || sameLetter(token);

  /** “At first I thought… Now…” → starter pieces. “Use an example.” → a prompt sentence. */
  function parse(hint) {
    const starters = [], prompts = [];
    for (const part of String(hint ?? '').replace(/<[^>]+>/g, ' ').split(/(?<=[.?!])\s+(?=\S)/u)) {
      if (/…|\.\.\.|_{2,}/.test(part)) {
        const pieces = part.split(/…|\.\.\.|_{2,}/).map(tokens).filter(x => x.length);
        if (pieces.length) starters.push(pieces);
      } else if (tokens(part).length) prompts.push(part);
    }
    return { starters, prompts };
  }
  const startsWith = (list, piece, at = 0) => piece.every((x, i) => list[at + i] === x);
  /** Remove a starter where it was given: its first piece at the beginning, the rest in order after it. */
  function strip(list, pieces) {
    if (!startsWith(list, pieces[0])) return list;
    let out = list.slice(pieces[0].length), from = 0;
    for (const piece of pieces.slice(1)) {
      for (let i = from; i + piece.length <= out.length; i++) if (startsWith(out, piece, i)) { out = out.slice(0, i).concat(out.slice(i + piece.length)); from = i; break; }
    }
    return out;
  }
  function own(text, starters) {
    const list = tokens(text);
    let best = list;
    for (const pieces of starters) { const left = strip(list, pieces); if (left.length < best.length) best = left; }
    // A script without spaces keeps one long token, so compare by characters.
    if (best === list && UNSPACED.test(text)) for (const pieces of starters) {
      const start = pieces[0].join(''), all = list.join('');
      if (start && all.startsWith(start)) best = tokens(all.slice(start.length));
    }
    return best;
  }

  /** opts: kind, hints[] (starter or prompt text), prompts[], models[], peers[], within (text a label must come from) */
  function check(value, opts = {}) {
    const { kind = 'response', hints = [], prompts = [], models = [], peers = [], within } = opts;
    const no = reason => ({ ok: false, reason });
    const text = String(value ?? '').trim();
    if (!tokens(text).length) return no('blank');
    if (/_{2,}/.test(text)) return no('unfinished');
    const parsed = hints.map(parse), starters = parsed.flatMap(x => x.starters);
    const fixed = new Set([...prompts, ...parsed.flatMap(x => x.prompts)].flatMap(x => [bare(String(x).replace(/<[^>]+>/g, ' ')), ...sentences(String(x).replace(/<[^>]+>/g, ' ')).map(bare)]).filter(Boolean));
    if (kind !== 'label') for (const model of models) for (const line of sentences(model)) if (tokens(line).length > 4 || UNSPACED.test(line)) fixed.add(bare(line));
    // Every sentence came from the page, short ones included: “You breathed… I heard ‘empty’ clearly.”
    const lines = new Set(models.flatMap(sentences).map(bare)), parts = sentences(text).map(bare);
    if (kind !== 'label' && parts.length > 1 && parts.every(x => fixed.has(x) || lines.has(x))) return no('copied');
    const kept = sentences(text).filter(x => !fixed.has(bare(x)));
    if (!kept.length || fixed.has(bare(text))) return no('copied');
    const rest = kept.join(' . '), mine = own(kept[0], starters).concat(...kept.slice(1).map(x => own(x, starters)));
    // “Why?” and “¿Por qué?” are whole questions, even where the starter begins the same way.
    if (!mine.length) return kind === 'question' && MARK.test(text) && !/…|\.{3}/.test(text) && tokens(rest).every(x => ASKS.has(x)) ? { ok: true } : no('unfinished');

    const all = tokens(rest), unspaced = UNSPACED.test(rest), marked = MARK.test(text);
    if (mash(plain(text)) || EMPTY.has(bare(rest)) || EMPTY.has(mine.join(' '))) return no('filler');
    const real = mine.filter(x => !junk(x));
    const asks = kind === 'question' && (marked || all.some(x => ASKS.has(x)) || all.length > 1 && OPENS.has(all[0]));
    if (!real.length && !(asks && mine.some(x => ASKS.has(x)))) return no('filler');
    if (kind !== 'label' && all.length > 1 && all.every(x => LIST.has(x) || /^\p{N}+$/u.test(x))) return no('filler');
    if (kind !== 'label' && all.length > 1 && new Set(all).size === 1) return no('filler');
    if (all.every(x => /^[a-z]$/.test(x))) return no(all.length > 1 ? 'filler' : 'detail');
    if (unspaced && new Set(all.join('')).size < 2 && all.join('').length > 2) return no('filler');

    if (kind === 'label') {
      if (within != null && tokens(within).length && !contains(within, text)) return no('moment');
      return { ok: true };
    }
    if (peers.some(x => tokens(x).length && bare(x) === bare(text))) return no('duplicate');
    if (kind === 'question') {
      // A question mark settles it in any language. Without one, look for a question word or a request.
      const latin = /^[\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{M}\s]+$/u.test(text);
      if (latin && !asks && !REQUEST.test(plain(text))) return no('question');
      return { ok: true };
    }
    // “Today she paused.” is a complete idea. “paused” on its own needs the rest of the thought.
    if (all.length < 2 && !(unspaced && new Set(all.join('')).size > 1)) return no('detail');
    return { ok: true };
  }
  function contains(whole, part) {
    const a = tokens(whole), b = tokens(part);
    if (UNSPACED.test(part)) return a.join('').includes(b.join(''));
    return b.length > 0 && a.some((_, i) => startsWith(a, b, i));
  }

  const SAY = {
    blank: ['Write your answer here.', 'Escribe tu respuesta aquí.'],
    unfinished: ['Finish the sentence with your own idea.', 'Completa la oración con tu propia idea.'],
    copied: ['This matches the prompt or an example. Add your own idea.', 'Esto es igual a la consigna o a un ejemplo. Añade tu propia idea.'],
    filler: ['Write your own idea here. Any language works.', 'Escribe aquí tu propia idea. Puedes usar cualquier idioma.'],
    fillerQuestion: ['Write the question you would ask. Any language works.', 'Escribe la pregunta que harías. Puedes usar cualquier idioma.'],
    duplicate: ['This matches another answer. Write something different here.', 'Es igual a otra respuesta. Escribe algo distinto aquí.'],
    question: ['Write it as a question. Adding a question mark (?) works in any language.', 'Escríbelo como pregunta. Puedes añadir signos de interrogación (¿?).'],
    detail: ['Say a little more. What happened, or why?', 'Di un poco más. ¿Qué pasó o por qué?'],
    moment: ['Use words from your opening.', 'Usa palabras de tu inicio.'],
    pause: ['Add / between the source and the fact, where you will pause.', 'Añade / entre la fuente y el dato, donde harás la pausa.']
  };
  const message = (reason, es, kind) => (SAY[reason === 'filler' && kind === 'question' ? 'fillerQuestion' : reason] || SAY.blank)[es ? 1 : 0];

  /** Remembers each field's prompt and each character line, in both languages, as a lesson draws them. */
  function book() {
    const hints = {}, prompts = {}, models = new Set();
    const add = (map, k, x) => { if (x) (map[k] = map[k] || new Set()).add(x); };
    // A starter from another box, still unfilled, is unfinished here too. “¿Por qué?” stays a whole question.
    const borrowed = x => { const all = bare(x); return !!all && Object.values(hints).some(set => [...set].some(h => parse(h).starters.some(s => { const y = s.flat(); return y.join(' ') === all && !y.every(z => ASKS.has(z)); }))); };
    return {
      ask(k, title, hint) { add(prompts, k, title); add(hints, k, hint); },
      line(x) { models.add(x); },
      check: (k, value, o = {}) => borrowed(value) ? { ok: false, reason: 'unfinished' } : check(value, { ...o, hints: [...(hints[k] || [])], prompts: [...new Set(Object.values(prompts).flatMap(set=>[...set]))], models: [...models] })
    };
  }

  /** Read a saved draft. An unreadable one is set aside whole, and any readable answers and earned code come back. */
  function load(key, defaults = {}) {
    const good = x => x && typeof x === 'object' && !Array.isArray(x);
    let raw;
    try { raw = w.localStorage.getItem(key); } catch { return { state: defaults, available: false, recovered: '' }; }
    if (!raw) return { state: defaults, available: true, recovered: '' };
    try { const x = JSON.parse(raw); if (good(x)) return { state: x, available: true, recovered: '' }; } catch {}
    const state = { ...defaults };
    for (const [, k, v] of raw.matchAll(/"([A-Za-z]\w*)":("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?=[,}\]])|true|false)/g)) try { state[k] = JSON.parse(v); } catch {}
    let available = true;
    try { w.localStorage.setItem(key + ':recovered', raw); } catch { available = false; }
    return { state, available, recovered: raw };
  }
  /** Work finished before this check existed keeps counting while it is unchanged. */
  function keep(state, keys) {
    if (state.done && !Array.isArray(state.kept)) state.kept = keys.map(k => state[k]).filter(x => typeof x === 'string' && x.trim());
    return state;
  }
  const kept = (state, k) => !!(state.earned || state.done) && Array.isArray(state.kept) && state.kept.includes(state[k]);
  /** A code and reflection earned in the earlier version of a lesson on this device. */
  function earlier(id) {
    try { const x = JSON.parse(w.localStorage.getItem('slpreview:lesson79:' + id) || 'null'); return x && typeof x.code === 'string' && x.code ? { code: x.code, text: String(x.text || '') } : null; } catch { return null; }
  }
  /** The authored words on screen. Student writing, quoted answers and codes are never read aloud. */
  function spoken(host) {
    const hide = [...host.querySelectorAll('[data-own],blockquote,textarea,input,#result,#copied,#copyResult,#workTools,.lessonExports,.fieldError')], was = hide.map(x => x.style.display);
    hide.forEach(x => { x.style.display = 'none'; });
    const text = host.innerText;
    hide.forEach((x, i) => { x.style.display = was[i]; });
    return text;
  }

  /** Per-field feedback. Nothing appears while a student types: it waits until they leave the field or try to continue. */
  function feedback({ root, attr = 'data-key', es, test, kind = () => 'response' }) {
    const doc = root.ownerDocument || root, sel = 'textarea[' + attr + ']', key = el => el.getAttribute(attr);
    let down = false, waiting = null;
    const err = el => doc.getElementById('fe-' + key(el));
    function clear(el) { const box = err(el); if (box) box.remove(); el.removeAttribute('aria-invalid'); const d = (el.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== 'fe-' + key(el)); if (d.length) el.setAttribute('aria-describedby', d.join(' ')); else el.removeAttribute('aria-describedby'); }
    function show(el) {
      if (!el.isConnected) return true;
      const r = test(key(el));
      if (r.ok) { clear(el); return true; }
      let box = err(el);
      if (!box) {
        box = doc.createElement('span'); box.id = 'fe-' + key(el); box.className = 'fieldError'; box.setAttribute('role', 'status');
        el.insertAdjacentElement('afterend', box);
        el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), box.id].filter(Boolean).join(' '));
      }
      el.setAttribute('aria-invalid', 'true');
      const text = message(r.reason, es(), kind(key(el))); if (box.textContent !== text) box.textContent = text;
      return false;
    }
    const later = el => { if (el.value.trim()) show(el); };
    // Wait for the tap to finish, so a new message never moves the button under a finger.
    doc.addEventListener('pointerdown', () => { down = true; }, true);
    for (const name of ['pointerup', 'pointercancel']) doc.addEventListener(name, () => { down = false; const el = waiting; waiting = null; if (el) setTimeout(() => later(el), 60); }, true);
    root.addEventListener('focusout', e => { const el = e.target; if (!el.matches?.(sel)) return; if (down) waiting = el; else setTimeout(() => { if (doc.activeElement !== el) later(el); }, 0); });
    root.addEventListener('input', e => { const el = e.target; if (el.matches?.(sel) && err(el)) setTimeout(() => { if (el.isConnected && err(el) && test(key(el)).ok) clear(el); }, 0); });
    return {
      /** Explain every open field, focus the first and report whether all are ready. */
      all() { let first = null; for (const el of root.querySelectorAll(sel)) if (!show(el)) first = first || el; if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'center' }); } return !first; },
      refresh() { for (const el of root.querySelectorAll(sel)) if (err(el)) show(el); }
    };
  }
  if (w.document?.head) {
    const css = w.document.createElement('style');
    css.textContent = '.fieldError{display:block;margin-top:6px;padding:8px 12px;border-left:4px solid #b45309;border-radius:8px;background:#fff3da;color:#6b3a00;font-weight:600;font-size:.95rem;line-height:1.4}.night .fieldError,.dark .fieldError,body.night .fieldError{background:#3d2b0c;color:#ffe2ad}button[data-wait=true]{opacity:.62}#hint.ask-now{font-weight:700}';
    w.document.head.append(css);
  }
  return { check, message, book, load, keep, kept, earlier, spoken, feedback, tokens, contains, parse };
});
