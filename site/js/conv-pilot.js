/* Speaking Lab Conversations: one-episode player pilot (PRIVATE, Dec 15, 2026). "Is Anybody Actually Listening?" in
   Respectful Classroom Communication, on card c03 (Audience and Speaker Expectations: the episode's first aligned card).
   It gives the episode its existing English recording (media/narration/conversation/u1-conversation-01.en.mp3, verified
   by SHA-256 against the approved baseline) and the seven measured line starts, so the site's ONE narration player
   (js/narration.js) plays it: load on demand, one recording at a time, stops on leaving. Pilot behaviour (js/conversations.js
   + js/narration.js): the transcript stays in the reader's language with a portrait on every line, the current line and the
   speaker are marked, each line has "Replay line" (that line only, then pause), −5 s / +5 s, Start over, speeds 0.75–1.5×,
   and following the transcript starts OFF. The recording is not listening-approved yet ("unreviewed"), so it plays only on a
   local copy; elsewhere the transcript is the experience, exactly as before. Off (no data/pilots-v2.json): nothing changes. */
/* Sprint (Dec 15): the pilot takes a list (pilots-v2.json "conversations": {on, list}; the original single "conversation" entry still
   works). An entry with recap: true is a lesson's closing conversation: SLConvPilot.showRecap lets the lesson's end panel show
   it to students (js/conversations.js), as the lesson's Learning Studio design asks; recaps stay teacher-only everywhere else. */
(function (root) {
  "use strict";
  function all() {
    var X = root.SLPilots, out = [];
    if (!X) return out;
    var one = X.part("conversation"), list = X.part("conversations");
    if (one) out.push(one);
    if (list && Array.isArray(list.list)) list.list.forEach(function (c) { if (c && c.on !== false) out.push(c); });
    return out;
  }
  function find(id) { return all().filter(function (c) { return c.episode === id; })[0] || null; }
  /** Cues [{turn, start, end}] from line starts: each line ends where the next begins; the last at the track's end. Pure; tested. */
  function cues(starts, duration) {
    return (starts || []).map(function (s, i) { return { turn: i, start: s, end: i + 1 < starts.length ? starts[i + 1] : duration }; });
  }
  function adapt(E) {
    var go = function () {
      var C = E && find(E.id); if (!C || !E.rev || !E.rev[C.lang]) return E;
      if ((C.starts || []).length !== (E.turns || []).length) return E;   // the timing must match the transcript line for line
      E.audio = Object.assign({}, E.audio); E.audio[C.lang] = { present: true, reviewed: false, rev: E.rev[C.lang], cues: cues(C.starts, C.duration) };
      E.pilotPlayer = { lang: C.lang, speeds: C.speeds, label: ["English audio. The transcript is below; replay any line.", "Audio en inglés. La transcripción en español está abajo; repite cualquier línea en inglés."],
        replay: ["Replay line", "Repetir la línea"] };
      return E;
    };
    return root.SLPilots ? root.SLPilots.ready.then(go) : E;
  }
  function at(lessonId) { var C = all().filter(function (c) { return !c.recap && c.lesson === lessonId; })[0]; return C ? C.card : null; }
  function showRecap(recapId) { var C = find(recapId); return !!(C && C.recap); }
  root.SLConvPilot = { adapt: adapt, at: at, cues: cues, showRecap: showRecap, list: all };
})(typeof window !== "undefined" ? window : globalThis);
