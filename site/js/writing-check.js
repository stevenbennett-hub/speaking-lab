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
  const EMPTY = new Set(['i dont know', 'i do not know', 'dont know', 'not sure', 'im not sure', 'no idea', 'i have no idea', 'n a', 'no se', 'no lo se', 'no se que poner', 'ni idea', 'no tengo idea', 'je ne sais pas', 'nao sei', 'sijui', 'لا أعرف', 'لا اعرف', '不知道', '我不知道', '몰라요', '모르겠어요', '모르겠습니다', '없어요', '없습니다', 'မသိဘူး', 'ບໍ່ຮູ້'].map(bare));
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
    for (const part of String(hint ?? '').replace(/<[^>]+>/g, ' ').replace(/([.?!])\s+(?=\S)/gu, '$1\u0000').split('\u0000')) {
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
    // One Korean word can be a whole sentence: “도왔어요” means “(they) helped.”
    if (all.length < 2 && !(unspaced && new Set(all.join('')).size > 1) && !/\p{Script=Hangul}{3}/u.test(all[0].normalize('NFC'))) return no('detail');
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

  /** A stand-in for saved work while a lesson reads its own cards: no student writing, every question answered with choice n,
      flip cards open. fields are the writing boxes; own holds real settings such as { solo: true }. */
  function showing(own, fields, n, more = {}) {
    const mine = { ...own, ...more }, quiet = new Set(['done', 'earned', 'code', 'kept', 'recovered', 'legacy', 'legacy19', 'priorCredit', 'before', 'fastA', 'fastB', 'step']);
    return new Proxy(mine, { get: (o, k) => typeof k !== 'string' || k in o ? o[k] : fields.includes(k) ? '' : quiet.has(k) ? undefined : /^(open|flip|seen|reveal|model|r\d$)/.test(k) ? true : n, has: () => true });
  }

  /** Remembers each field's prompt and each character line, in both languages, as a lesson draws them. */
  function book() {
    const hints = {}, prompts = {}, models = new Set();
    const add = (map, k, x) => { if (x) (map[k] = map[k] || new Set()).add(x); };
    // A starter from another box, still unfilled, is unfinished here too. “¿Por qué?” stays a whole question.
    // Every authored line a lesson can show, in both languages. Student writing never goes in here.
    const texts = new Set(), whole = new Set(); let all = '';
    const flat = x => ' ' + bare(x) + ' ', untag = x => String(x ?? '').replace(/<[^>]+>/g, ' ');
    function page(...list) {
      for (const x of list.flat(Infinity).map(y => typeof y === 'string' ? y.replace(/="data:[^"]*"/g, '') : y).flatMap(y => /<[a-z/]/i.test(y ?? '') ? [y, ...String(y).replace(/<textarea[^]*?<\/textarea>/g, ' ').split(/<[^>]+>/)] : [y])) {
        const text = untag(String(x ?? '').replace(/<textarea[^]*?<\/textarea>/g, ' ')); if (!bare(text)) continue;
        texts.add(text.trim());
        for (const y of [text, ...sentences(text)]) whole.add(bare(y));
        all += '|' + flat(text);
      }
    }
    /** A model shown to compare with after writing. Copying a full sentence of it is copying; sharing some of its words is not. */
    function exact(...list) {
      for (const x of list.flat(Infinity)) { const text = untag(x); texts.add(text.trim()); whole.add(bare(text)); for (const y of sentences(text)) if (tokens(y).length >= LONG) whole.add(bare(y)); }
    }
    /** Learn whatever a lesson actually shows, as it is shown: headings, credits, hints and Canvas steps too.
        Anything the student wrote is left out: marked text, boxes, and any line that shares words with saved work. */
    function watch(root, state) {
      root = root.ownerDocument.body; // hints and Canvas steps can sit outside the card
      const deep = x => typeof x === 'string' ? [bare(x)] : x && typeof x === 'object' ? Object.values(x).flatMap(deep) : [];
      const see = host => {
        const mine = deep(state()).filter(x => x.length > 2), walk = root.ownerDocument.createTreeWalker(host, 4), done = new Set();
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const el = n.parentElement; if (!el || el.closest('textarea,script,style,select,blockquote,[data-own],[data-model],.fieldError,.lessonExports,#copied,#copyResult')) continue;
          const block = el.closest('p,li,h1,h2,h3,summary,button,label,.k,div') || el, line = el === block || block.querySelector('[data-own],[data-model],textarea,select,blockquote') ? n.data : block.textContent;
          for (const x of [n.data, line]) {
            const text = bare(x); if (done.has(text) || text.split(' ').length < 4) continue; done.add(text);
            if (!whole.has(text) && !mine.some(y => (' ' + text + ' ').includes(' ' + y + ' ') || (' ' + y + ' ').includes(' ' + text + ' '))) page(x);
          }
        }
      };
      see(root); new w.MutationObserver(() => see(root)).observe(root, { childList: true, subtree: true });
    }
    const LONG = 5; // shorter runs of shared words are ordinary language
    function fromCards(value, starters, deep = true, asks = false) {
      const w = tokens(value); if (!w.length || !all) return false;
      if (/\bM\d+L\d+(V\d+)? \d\/\d F\d/.test(value)) return true; // a completion code is not an answer
      const n = w.length, first = Math.max(0, ...starters.map(p => startsWith(w, p[0]) ? p[0].length : 0));
      // 1. The whole answer is card text laid end to end: “Purpose · To explain…”
      const run = w.map((_, i) => { let j = i + LONG; if (j > n || !all.includes(' ' + w.slice(i, j).join(' ') + ' ')) return 0; while (j < n && all.includes(' ' + w.slice(i, j + 1).join(' ') + ' ')) j++; return j; });
      const reach = Array(n + 1).fill(0); reach[0] = 1;
      const go = (i, j) => { reach[j] = 1; };
      for (let i = 0; i < n; i++) if (reach[i]) {
        if (!i && first) go(0, first);
        for (let j = i + 1; j <= Math.min(n, i + 60); j++) if (whole.has(w.slice(i, j).join(' ')) && !(asks && first && i === first && j === n && j - i < LONG)) go(i, j); // in a question box, “Why did you…” + “pause?” is the student’s question, even if a button says “Pause”
        for (let j = i + LONG; j <= run[i]; j++) go(i, j);
        if (junk(w[i])) go(i, i + 1); // “ok” beside a card line adds nothing
      }
      if (reach[n] && n > 1) return true;
      // 2. Several short pieces of a card, one after another.
      const parts = sentences(value);
      if (parts.length > 1 && parts.every(x => all.includes(flat(x))) && parts.some(x => tokens(x).length > 2)) return true;
      // 3. A long card line, with nothing that is an answer by itself beside it.
      const rest = []; let took = false;
      for (let i = first; i < n;) if (run[i]) { took = true; i = run[i]; rest.push('.'); } else rest.push(w[i++]);
      if (took && !check(rest.join(' ')).ok) return true;
      // 4. The same line with any short label before or after it.
      if (deep) for (const m of String(value).matchAll(/\s*[:·|•–—=]\s*|\s+-+\s+|\n+/gu)) {
        const a = String(value).slice(0, m.index), b = String(value).slice(m.index + m[0].length);
        if (tokens(a).length <= LONG && tokens(b).length > 1 && fromCards(b, starters, false) || tokens(b).length <= LONG && tokens(a).length > 1 && fromCards(a, starters, false)) return true;
      }
      return false;
    }
    // Buttons and labels most lessons share. None of them is a student's own idea.
    page('Speak Up|Speaking Lab|Module 1 · Speech|Módulo 1 · Oratoria|My Modules|Mis módulos|English|Español|Light|Claro|Dark|Oscuro|Listen|Escuchar|Listen to this step|Escuchar este paso|Stop|Detener|Copy|Copiar|Copy my work|Copiar mi trabajo|Copy my draft|Copiar mi borrador|Copy all my work|Copiar todo mi trabajo|Copy code and reflection|Copiar código y reflexión|Download|Descargar|Back|Atrás|Back to course|Volver al curso|Overview|Inicio|Lesson overview|Inicio de la lección|Resumen de la lección|Continue|Continuar|Next|Siguiente|Let’s get started|Empecemos|Start over|Volver a empezar|Clear and start over|Borrar y empezar|Keep my work|Conservar mi trabajo|Saved on this device|Guardado aquí|Guardado en este dispositivo|Before you continue|Antes de continuar|Flip card|Voltear tarjeta|Finish lesson|Terminar la lección|Lesson complete|Lección completada|Choose your goal|Elige tu meta|Choose the goal|Elige la meta|Choose today’s goal|Elige la meta de hoy|Check your choice|Revisa tu respuesta|Journal|Diario|Rehearse|Ensayar|Share|Compartir|Finish 2.1|Terminar 2.1|See Jordan’s side|Mira lo que piensa Jordan'.split('|'));
    const borrowed = x => { const all = bare(x); return !!all && Object.values(hints).some(set => [...set].some(h => parse(h).starters.some(s => { const y = s.flat(); return y.join(' ') === all && !y.every(z => ASKS.has(z)); }))); };
    return {
      ask(k, title, hint) { add(prompts, k, title); add(hints, k, hint); },
      line(x) { models.add(x); },
      /** All authored text a lesson can show, both languages and every path. Copying any of it is explained as copied. */
      page, exact, watch, texts: () => [...texts],
      /** o.cards: false for a name or title the student is meant to take from the page. */
      check(k, value, o = {}) {
        if (borrowed(value)) return { ok: false, reason: 'unfinished' };
        const r = check(value, { ...o, hints: [...(hints[k] || [])], prompts: [...new Set(Object.values(prompts).flatMap(set=>[...set]))], models: [...models] });
        // “What happened?” is a real question even when a card asks it too.
        if (!r.ok || o.cards === false || !all || o.kind === 'question' && tokens(value).length < 3 && tokens(value).some(x => ASKS.has(x))) return r;
        return fromCards(value, Object.values(hints).flatMap(set => [...set]).flatMap(h => parse(h).starters), true, o.kind === 'question') ? { ok: false, reason: 'copied' } : r;
      }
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
  /** Work finished before this check existed keeps counting while it is unchanged, box by box: { why: 'text', … }.
      It never carries over to another box. Earned status and codes are stored apart from this and never depend on it. */
  const words = x => typeof x === 'string' && !!x.trim(), map = x => !!x && typeof x === 'object' && !Array.isArray(x);
  function keep(state, keys) {
    const old = state.kept;
    if (Array.isArray(old)) {
      // Earlier saves listed the answers in box order. A shorter list has lost its order, so match what each box still holds.
      const inOrder = old.length === keys.length;
      state.kept = Object.fromEntries(keys.filter((k, i) => words(state[k]) && (inOrder ? old[i] === state[k] : old.includes(state[k]))).map(k => [k, state[k]]));
    } else if (state.done && !map(old)) state.kept = Object.fromEntries(keys.filter(k => words(state[k])).map(k => [k, state[k]]));
    return state;
  }
  const kept = (state, k) => !!(state.earned || state.done) && map(state.kept) && words(state[k]) && Object.hasOwn(state.kept, k) && state.kept[k] === state[k];
  /** A code and reflection earned in the earlier version of a lesson on this device. */
  function earlier(id) {
    try { const x = JSON.parse(w.localStorage.getItem('slpreview:lesson79:' + id) || 'null'); return x && typeof x.code === 'string' && x.code ? { code: x.code, text: String(x.text || '') } : null; } catch { return null; }
  }
  /** The authored words on screen. Student writing, quoted answers, menus and codes are never read aloud.
      The page is only read: nothing is hidden or moved, so a menu keeps its choice and its focus. */
  const PRIVATE = '[data-own],blockquote,textarea,input,select,datalist,script,style,template,#result,#copied,#copyResult,#workTools,.lessonExports,.fieldError';
  function spoken(host) {
    const view = host.ownerDocument.defaultView, inline = /^(inline|contents|ruby)/;
    const read = node => {
      if (node.nodeType === 3) return node.data.replace(/\s+/g, ' ');
      if (node.nodeType !== 1 || node.matches(PRIVATE)) return '';
      if (node.localName === 'br') return '\n';
      const css = view.getComputedStyle(node);
      if (css.display === 'none' || css.visibility === 'hidden') return '';
      const inside = node.localName === 'details' && !node.open ? [...node.children].filter(x => x.localName === 'summary').slice(0, 1) : [...node.childNodes];
      const text = inside.map(read).join('');
      return inline.test(css.display) ? text : '\n' + text + '\n';
    };
    return read(host).split('\n').map(x => x.trim()).filter(Boolean).join('\n');
  }

  /** Per-field feedback. Nothing appears while a student types: it waits until they leave the field or try to continue. */
  function feedback({ root, attr = 'data-key', es, test, kind = () => 'response', say }) {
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
      const text = say?.(r.reason, es(), kind(key(el))) || message(r.reason, es(), kind(key(el))); if (box.textContent !== text) box.textContent = text;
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
  return { check, message, book, showing, load, keep, kept, earlier, spoken, feedback, tokens, contains, parse };
});
