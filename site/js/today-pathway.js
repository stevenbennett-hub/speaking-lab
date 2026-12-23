// The guided meeting owns scheduling, progress and all gates. This layer
// reuses the existing controls and the approved bilingual lesson content.
(function(w){
'use strict';
const d=w.document;
if(!w.SLBuild?.preview || !d?.createElement || !d.head) return;
const roster={"u1-classroom-orientation":["1.1","imani","m1-1-initiative-imani"],"u1-respectful-audience":["1.2","mateo","m1-2-distraction-mateo"],"u1-symbols-and-meaning":["1.3","maya","m1-3-referent-maya"],"u1-transactional-communication":["1.4","jordan","m1-4-message-jordan"],"u1-communication-barriers":["1.5","imani","m1-5-physical-noise-imani"],"u1-speech-anxiety":["1.6","mateo","m1-6-strategy-mateo"],"u1-delivery-fundamentals":["1.7","maya","m1-7-eye-contact-maya"],"u1-speaking-way":["1.8","jordan","m1-7-vocal-delivery-jordan"],"u1-ethical-communication":["1.9","imani","m1-9-attribution-imani"],"u1-keyword-rehearsal":["1.10","mateo","m1-10-central-idea-mateo"],"u2-audience-analysis":["2.1","maya","m2-1-adaptation-maya"],"u2-listening-peer-feedback":["2.2","jordan","m2-2-active-listening-jordan"],"u2-topic-and-purpose":["2.3","imani","m2-3-specific-purpose-imani"],"u2-credible-sources":["2.4","jordan","m2-4-relevance-jordan"],"u2-gale-search-strategies":["2.5","maya","m2-5-database-maya"],"u2-reading-research-notes":["2.6","jordan","m2-6-annotation-jordan"],"u2-apa-references":["2.7","imani","m2-7-author-imani"],"u2-oral-citations":["2.8","maya","m2-8-oral-citation-maya"],"u2-thesis-organization":["2.9","mateo","m2-9-thesis-mateo"],"u2-speech-outlines":["2.10","jordan","m2-10-speaking-outline-jordan"],"u2-supporting-evidence":["2.11","imani","m2-11-statistic-imani"],"u3-informative-foundations":["3.1","mateo","m3-1-persuade-mateo"],"u3-speech-openings-closings":["3.2","jordan","m3-2-conclusion-jordan"],"u3-roots-achievements":["3.3","maya","m3-3-achievement-maya"],"u3-challenges-legacy":["3.4","imani","m3-4-contribution-imani"],"u3-true-stories":["3.5","mateo","m3-5-anecdote-mateo"],"u3-presentation-aids":["3.6","jordan","m3-6-credit-jordan"],"u3-rehearse-revise":["3.7","maya","m3-7-revision-maya"],"u4-delivery-methods":["4.1","imani","m4-1-memorized-imani"],"u4-concrete-directions":["4.2","maya","m4-2-command-maya"],"u4-plan-process":["4.3","mateo","m4-3-process-mateo"],"u4-step-visuals":["4.4","jordan","m4-4-orientation-jordan"],"u4-props-and-speaking":["4.5","imani","m4-5-visibility-imani"],"u4-demo-rehearsal":["4.6","jordan","m4-6-backup-plan-jordan"],"u5-stories-attention":["5.1","mateo","m5-1-term-1-mateo"],"u5-choose-story":["5.2","maya","m5-2-term-2-maya"],"u5-narrative-arc":["5.3","mateo","m5-3-term-1-mateo"],"u5-vivid-details":["5.4","imani","m5-4-term-1-imani"],"u5-narrative-rehearsal":["5.5","mateo","m5-5-term-1-mateo"],"u6-understanding-persuasion":["6.1","maya","m6-1-persuasive-goal-maya"],"u6-ethos-pathos-logos":["6.2","mateo","m6-2-logos-mateo"],"u6-debatable-question":["6.3","imani","m6-3-term-2-imani"],"u6-claim-arguments":["6.4","maya","m6-4-term-1-maya"],"u6-evidence-map":["6.5","jordan","m6-5-term-1-jordan"],"u6-sound-reasoning":["6.6","mateo","m6-6-term-2-mateo"],"u6-fallacies-ads":["6.7","imani","m6-2-ethos-imani"],"u6-ad-social-pressure":["6.8","maya","m6-2-pathos-maya"],"u6-ad-ethical-persuasion":["6.9","jordan","m6-1-audience-adaptation-jordan"],"u6-persuasive-slides":["6.10","imani","m6-10-term-2-imani"],"u6-counterargument":["6.11","mateo","m6-11-term-2-mateo"],"u6-persuasive-closing":["6.12","jordan","m6-12-term-1-jordan"],"u6-persuasive-rehearsal":["6.13","maya","m6-13-term-1-maya"]};
const icons=['M9 15 5 14l-2-1 4-4 3 .3M15 15l.3 3-4 4-1-5M8 13C10 6 15 3 21 3c0 6-3 11-10 13z M6 16l-3 5 5-3M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0','M14 14H8l-5 4V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2M19 9h1a1 1 0 0 1 1 1v11l-4-3h-6','M9 17h6m-5 4h4M9 14c0-2-4-3-3-8a6.4 6.4 0 0 1 12 0c1 5-3 6-3 8M12 14v-4l2-2m-2 2-2-2','M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 4V3m0 4h4','M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v5m-5 1h10','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6'];
const stages=['ready','connect','learn','practice','show'];
const svg=path=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
function pathway(screens,current,phase,label,esc){
 const active=phase(current);
 const available=stages.map((p,i)=>[p,i,screens.findIndex(x=>phase(x)===p)]).filter(a=>a[2]>=0);
 return '<ol class="todayPath" aria-label="'+esc(label('phases'))+'">'+available.map(([p,i,j])=>{
  const here=p===active, earlier=stages.indexOf(active)>i;
  return '<li data-cm-phase="'+p+'" class="'+(earlier?'past':'')+'"><button type="button" '+(here?'aria-current="step"':'data-cm-go="'+j+'"')+'><span>'+svg(icons[i])+'</span>'+esc(label('ph_'+p))+'</button></li>';
 }).join('')+'</ol>';
}
function banner(id,title,sub,path,es,esc,day){
 const [num,actor,picture]=roster[id];
 return '<div class="todayHero" lang="'+(es?'es':'en')+'" data-today-lesson="'+num+'" data-actor="'+actor+'"><div class="todayCopy"><div class="todayTag">'+(es?'Lección ':'Lesson ')+num+' · '+esc(day)+' · '+esc(path)+'</div><h1 id="cm-h" tabindex="-1">'+esc(title)+'</h1>'+
 (sub?'<p>'+esc(sub)+'</p>':'')+'<div class="todayMeter" hidden><b></b><span></span></div></div><div class="todayPhoto"><img alt="" src="media/vocabulary/'+picture+'.webp"></div></div>';
}
function addStyle(doc,css){
 const st=doc.createElement('style');st.textContent=css;doc.head.appendChild(st);
}
const coverCSS=`
@media screen {
body.tdFrame,body.tdFrame.emb78,body.tdFrame.emb78 #app:has(.cover78:not([hidden])),body.tdFrame #root:has(.cover78:not([hidden])){margin:0!important;padding:0!important;background:transparent!important;max-width:none!important}
body .tdCover.cover78,body .tdCover.cover78>.sheet78{background:transparent!important;box-shadow:none!important;border:0!important;max-width:none!important;width:100%!important;margin:0!important;padding:0!important;box-sizing:border-box}
body .tdCover.cover78>.sheet78{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:16px!important}
body .tdCover.cover78>.sheet78>:is(.title78,.label78,.pic78),body .tdCover.cover78>.meter78{display:none!important}
body .tdCover.cover78>.sheet78>.pair78{order:-2;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:20px!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
body .tdCover.cover78>.sheet78>.pair78>*{min-width:0;background:none!important;box-shadow:none!important;padding:0 0 0 49px!important;border:0!important;position:relative;color:inherit!important;text-align:left!important}
body .tdCover.cover78>.sheet78>.pair78>*+*{border-left:1px solid #9095ad55!important;padding-left:64px!important}
body .tdCover.cover78 .pair78 :is(h2,h3,h4){font:700 16px/1.35 Inter,system-ui,sans-serif!important;color:#135ea3!important;margin:0 0 5px!important;text-transform:none!important;letter-spacing:normal!important}
body .tdCover.cover78 .pair78>*+* :is(h2,h3,h4){color:#08776f!important}
body .tdCover.cover78 .pair78 p,body .tdCover.cover78 .exchange77 p{margin:0!important;font:400 16px/1.48 Inter,system-ui,sans-serif!important;color:inherit!important}
body .tdCover .tdIcon{position:absolute;top:0;left:0;background:#e6f2ff;color:#155ca5;padding:8px;border-radius:12px;display:flex}
body .tdCover .pair78>*+* .tdIcon{left:15px;background:#ddf6ef;color:#08776f}
body .tdCover.cover78>.sheet78>.exchange77{order:-1;display:grid!important;grid-template-columns:1fr!important;gap:11px!important;border:0!important;background:#eef8f6!important;border-radius:16px!important;padding:16px 18px!important;margin:0!important;color:#1b243c!important}
body .tdCover.cover78 .exchange77>div{display:flex!important;align-items:center!important;gap:14px!important;background:none!important;padding:0!important;border:0!important;box-shadow:none!important;color:inherit!important}
body .tdCover.cover78 .exchange77 img{width:52px!important;height:52px!important;object-fit:cover!important;border-radius:50%!important}
body .tdCover.cover78 .exchange77 strong{display:block!important;font-size:14px!important;color:#066b63!important}
body .tdCover.cover78 .sheet78>details,body .tdCover.cover78 .sheet78>.ready78{margin:0!important}
body .tdCover .tdScene img{display:block;width:100%!important;height:auto!important;object-fit:contain!important;border-radius:14px;margin-top:10px}
body .tdCover .tdScene .scene{width:100%;aspect-ratio:3.12;background-position:center top;background-size:100% auto}
body .tdCover .tdScene summary{cursor:pointer;font-size:15px;font-weight:650}
body .tdCover .tdSound{border:1px solid #86b9b4!important;background:white!important;border-radius:50%!important;color:#116761!important;display:grid!important;place-items:center!important;margin-left:auto!important;padding:7px!important;min-width:40px!important;width:40px!important;height:40px!important;flex:none;cursor:pointer}
body .tdCover .tdSound[aria-pressed=true]{background:#bbe7df!important}
body.tdNight .tdCover.cover78 .pair78 :is(h2,h3,h4),[data-theme=dark] body .tdCover.cover78 .pair78 :is(h2,h3,h4){color:#99caff!important}
body.tdNight .tdCover.cover78 .pair78>*+* :is(h2,h3,h4),[data-theme=dark] body .tdCover.cover78 .pair78>*+* :is(h2,h3,h4){color:#82e6ce!important}
body.tdFrame:not(.tdNight) .tdCover.cover78,
body.tdFrame:not(.tdNight) .tdCover.cover78>.sheet78{
 color-scheme:light;background:#fff!important;color:#1b1933!important
}
body.tdFrame:not(.tdNight) .tdCover.cover78 .sheet78 .pair78 p,
body.tdFrame:not(.tdNight) .tdCover.cover78 .sheet78>.ready78,
body.tdFrame:not(.tdNight) .tdCover.cover78 .sheet78>details{
 background:#fff!important;color:#1b1933!important
}
/* Paint both sides of the contrast pair. Transparent frames can otherwise
   get an opaque white canvas when the parent uses a different color-scheme. */
html:has(>body.tdFrame.tdNight .tdCover:not([hidden])),
body.tdFrame.tdNight:has(.tdCover:not([hidden])),
body.tdFrame.tdNight :is(main,#root,#app,article):has(.tdCover:not([hidden])){
 color-scheme:dark;background:#1d1e32!important;color:#f0f1fa!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78{
 --line78:#494b66;--accent78:#b8a8ff;--ink78:#f0f1fa;
 color-scheme:dark;color:#f0f1fa!important;background:#1d1e32!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78>.sheet78{
 background:#1d1e32!important;color:#f0f1fa!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78>.sheet78>.pair78,
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .pair78 :is(p,p span),
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>.ready78 :is(h2,ul,li){
 color:#f0f1fa!important;background:transparent!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .pair78 .tdIcon{background:#233e60!important;color:#a5d3ff!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .pair78>*+* .tdIcon{background:#173e40!important;color:#88ebd7!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78>.sheet78>.exchange77{
 background:#172f38!important;color:#e8f6f5!important;box-shadow:inset 0 0 0 1px #31505b!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .exchange77 :is(div,p){color:#e8f6f5!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .exchange77 strong{color:#88ebd7!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .exchange77 button.tdSound{
 background:#1c4149!important;color:#99eedb!important;border-color:#598a8c!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .exchange77 button.tdSound:is(:hover,[aria-pressed=true]){
 background:#88ebd7!important;color:#11363a!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>details{
 color:#f0f1fa!important;background:#27283f!important;border:1px solid #464864!important;
 border-radius:13px!important;padding:13px 16px!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>details :is(summary,p,li,strong,span){
 color:inherit!important;background:transparent!important
}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>details summary::marker,
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .ready78 li::marker{color:#bdb1ff!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>details a{color:#b6d7ff!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .sheet78>:is(.ready78,.foot78){background:#1d1e32!important;color:#f0f1fa!important;border-color:#494b66!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .foot78 button.start78{background:#b9acff!important;color:#1c1739!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 .foot78 button.start78:hover{background:#d7ceff!important}
:is(html[data-theme=dark] body,body.tdNight) .tdCover.cover78 :focus-visible{outline:3px solid #e2c5ff!important;outline-offset:3px}
@media(max-width:650px){
body .tdCover.cover78>.sheet78>.pair78{grid-template-columns:1fr!important;gap:14px!important}
body .tdCover.cover78>.sheet78>.pair78>*+*{padding-left:49px!important;border:0!important}
body .tdCover .pair78>*+* .tdIcon{left:0}
body .tdCover.cover78>.sheet78>.exchange77{padding:12px!important}
body .tdCover.cover78 .exchange77>div{gap:8px!important;align-items:flex-start!important}
body .tdCover.cover78 .exchange77 img{width:36px!important;height:36px!important}
}
}`;
addStyle(d,coverCSS+`
#sl2 .cm-shell{--td-ink:#20213c;--td-soft:#f5f4fc;--td-card:white;--td-v:#593ac7;--td-line:#dfe1ed}
[data-theme=dark] #sl2 .cm-shell{--td-ink:#f4f3ff;--td-soft:#2d2b48;--td-card:#1d1e32;--td-v:#c7baff;--td-line:#42445f}
#sl2 .cm-main{min-width:0;container-type:inline-size}
#sl2 .cm-main .todayPath{display:flex;gap:0;list-style:none;margin:3px 0 19px;padding:0;align-items:flex-start;text-align:center}
#sl2 .todayPath li{--t:#226bbe;--p:#e1edff;list-style:none;flex:1;position:relative;padding:0;margin:0;min-width:0}
#sl2 .todayPath [data-cm-phase=connect]{--t:#098579;--p:#d6f3ef}
#sl2 .todayPath [data-cm-phase=learn]{--t:#6343d9;--p:#ebe5ff}
#sl2 .todayPath [data-cm-phase=practice]{--t:#9a5a07;--p:#fff0d8}
#sl2 .todayPath [data-cm-phase=show]{--t:#287d4c;--p:#def4e5}
#sl2 .todayPath li:not(:last-child):after{content:"";height:3px;position:absolute;top:22px;left:50%;width:100%;background:var(--td-line)}
#sl2 .todayPath li.past:after{background:var(--t)}
#sl2 .todayPath button{background:none;border:0;padding:0 3px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--td-ink);font:700 14px/1.25 Inter,system-ui,sans-serif;width:100%;min-height:0;text-align:center;white-space:normal}
#sl2 .todayPath button span{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--p);color:var(--t);position:relative;z-index:1;box-shadow:0 0 0 5px var(--td-soft)}
#sl2 .todayPath button:hover span{transform:translateY(-2px)}
#sl2 .todayPath button[aria-current]{cursor:default;color:var(--td-v)}
#sl2 .todayPath button[aria-current] span{background:var(--t);color:white;box-shadow:0 0 0 4px var(--p)}
#sl2 .todayHero{display:grid;grid-template-columns:57% 43%;align-items:stretch;background:linear-gradient(110deg,#201c47,#37346b);border-radius:21px 21px 0 0;overflow:hidden;color:white}
#sl2 .todayCopy{align-self:center;padding:24px 8px 24px 30px;min-width:0}
#sl2 .todayHero .todayTag{font:700 12px/1.45 Inter,system-ui,sans-serif;letter-spacing:1.35px;text-transform:uppercase;color:#ded8ff}
#sl2 .todayHero #cm-h{font:750 clamp(30px,5.15cqw,48px)/1.08 "Inter Tight",Inter,system-ui,sans-serif;letter-spacing:-.04em;margin:12px 0 8px;color:white!important;overflow-wrap:anywhere}
#sl2 .todayHero p{font:400 17px/1.4 Inter,system-ui,sans-serif;color:#f4f1ff;margin:0}
#sl2 .todayPhoto{position:relative;align-self:center;background:#f6ce7c;aspect-ratio:1.54;clip-path:ellipse(98% 142% at 100% 53%)}
#sl2 .todayPhoto img{display:block;width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center top;clip-path:ellipse(98% 142% at 101.6% 53%)}
#sl2 .todayMeter:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:12px;font:600 14px/1.35 Inter,system-ui,sans-serif;margin-top:17px;color:white}
#sl2 .todayMeter span{height:6px;width:140px;border-radius:6px;background:linear-gradient(90deg,#7fe0cd var(--meter),#ffffff42 var(--meter))}
#sl2 .cm-main:has(.todayHero)>:is(.cm-meta,.cm-bar){display:none!important}
#sl2 .cm-main:has(.todayHero)>#cm-card{border:1px solid var(--td-line)!important;border-top:0!important;border-radius:0 0 20px 20px!important;box-shadow:0 8px 28px #30296a08!important;background:var(--td-card)!important;color:var(--td-ink);padding:20px 26px!important;margin:0!important;min-width:0}
#sl2 .todayPrep{background:var(--td-soft);border:0;border-radius:13px;padding:13px 17px;margin:0 0 17px;color:var(--td-ink)}
#sl2 .todayPrep summary{cursor:pointer;font-weight:700;font-size:15px}
#sl2 .todayPrep summary::marker{color:var(--td-v)}
#sl2 .todayPrep ul{margin:10px 0 0}
#sl2 .todayPrep p{margin:6px 0}
#sl2 .todayHero~#cm-card .lr-lesson:has(.tdCover:not([hidden])),#sl2 .todayHero~#cm-card #lr-root{margin:0!important;padding:0!important;border:none!important;background:transparent!important;max-width:none!important}
#sl2 .todayHero~#cm-card .top79 progress,#sl2 .todayHero~#cm-card .top79>.step79,#sl2 .todayHero~#cm-card .lr-bar{display:none!important}
#sl2 .cm-main:has(.todayHero) .cm-obj{display:inline-block;vertical-align:top;box-sizing:border-box;width:49%;margin:4px 0 15px;padding:0 14px!important;border:0!important;background:none!important}
#sl2 .cm-main:has(.todayHero) .cm-obj+.cm-obj{border-left:1px solid var(--td-line)!important}
#sl2 .cm-main:has(.todayHero) .cm-objk{color:var(--td-v)}
#sl2 #cm-map .cm-maplist .cm-maplink.is-current{background:var(--td-soft);color:var(--td-v);border-radius:10px;font-weight:700}
#sl2 #cm-map .tdNum{display:inline-block;margin-right:8px;font-size:12px;font-weight:700}
#sl2 .todayReminder{font-size:14px;margin:0 0 10px}
#sl2 .todayReminder>*{margin:0}
@container(max-width:685px){
#sl2 .todayCopy{padding:18px 8px 18px 15px}
#sl2 .todayHero p{font-size:15px}
#sl2 .todayHero .todayTag{font-size:10px}
#sl2 .todayPath button{font-size:12px}
#sl2 .todayPath button span{width:38px;height:38px}
#sl2 .todayPath li:not(:last-child):after{top:18px}
#sl2 .cm-main:has(.todayHero)>#cm-card{padding:14px!important}
#sl2 .cm-main:has(.todayHero) .cm-obj{width:100%}
#sl2 .todayHero #cm-h{font-size:clamp(23px,5.5cqw,32px)}
}
@container(max-width:500px){
#sl2 .todayHero{grid-template-columns:1fr;position:relative;min-height:152px}
#sl2 .todayCopy{padding:16px}
#sl2 .todayHero .todayTag,#sl2 .todayHero #cm-h{max-width:65%}
#sl2 .todayPhoto{width:30%;position:absolute;top:16px;right:10px;aspect-ratio:1.25;clip-path:none;border-radius:15px;overflow:hidden}
#sl2 .todayPhoto img{clip-path:none;object-position:center top}
#sl2 .todayHero p{margin-top:14px;clear:both}
#sl2 .todayHero #cm-h{min-height:18cqw;display:flex;align-items:center}
#sl2 .todayPath button{font-size:11px;padding:0 2px;overflow-wrap:anywhere}
#sl2 .todayPath button span{width:33px;height:33px}
#sl2 .todayPath li:not(:last-child):after{top:15px}
#sl2 .todayPath svg{width:19px}
}
`);
const subdocs=new WeakSet();
let reading=null;
function enhance(cover,es){
 if(cover.classList.contains('tdCover'))return;
 const doc=cover.ownerDocument;
 const pair=cover.querySelector('.pair78'),exchange=cover.querySelector('.exchange77');
 if(!pair||!exchange)return;
 cover.classList.add('tdCover');
 [...pair.children].slice(0,2).forEach((item,i)=>{
   const icon=doc.createElement('span');icon.className='tdIcon';icon.innerHTML=svg(icons[i?5:3]);item.prepend(icon);
 });
 const pic=cover.querySelector('.pic78');
 if(pic){
  const scene=doc.createElement('details'),label=doc.createElement('summary');
  scene.className='tdScene';label.textContent=es?'Ver la escena de la lección':'View the lesson scene';
  // Keep the opening tied to its dialogue, independently of the rotating header.
  if(exchange.dataset.opening==='1.1'){
   pic.removeAttribute('srcset');
   pic.src='media/learn-studio/mateo-later-bus.webp';
   pic.alt=es?'Mateo propone al micrófono que haya un autobús más tarde. Maya le hace una pregunta mientras Jordan e Imani escuchan.':'Mateo asks for a later bus at the microphone. Maya asks a question while Jordan and Imani listen.';
   pic.style.setProperty('aspect-ratio','auto','important');
   pic.style.setProperty('height','auto','important');
   pic.style.setProperty('object-fit','contain','important');
  }
  scene.append(label,pic);exchange.after(scene);
 }
 if(!w.speechSynthesis||!w.SpeechSynthesisUtterance)return;
 for(const row of exchange.children){
  const p=row.querySelector('p');if(!p||row.querySelector('button,audio'))continue;
  const speaker=p.querySelector('strong')?.textContent||'';
  const sound=doc.createElement('button');sound.className='tdSound';sound.type='button';
  sound.innerHTML=svg('M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14');
  sound.setAttribute('aria-label',(es?'Escuchar a ':'Listen to ')+speaker);sound.setAttribute('aria-pressed','false');
  sound.onclick=()=>{
   const stop=reading===sound;
   if(reading){reading.setAttribute('aria-pressed','false');reading=null;w.speechSynthesis.cancel()}
   if(stop)return;
   const line=new w.SpeechSynthesisUtterance(p.textContent.slice(speaker.length).trim());
   line.lang=es?'es-US':'en-US';line.rate=.95;
   sound.setAttribute('aria-pressed','true');reading=sound;
   line.onend=()=>{if(reading===sound){reading=null;sound.setAttribute('aria-pressed','false')}};
   line.onerror=e=>{line.onend();if(!['canceled','interrupted'].includes(e.error)){sound.hidden=true;sound.remove()}};
   w.speechSynthesis.speak(line);
  };
  row.append(sound);
 }
}
// The course header is authoritative for embedded lesson appearance.
function syncEmbeddedTheme(frame){
 const doc=frame.contentDocument;
 if(!doc?.body||!doc.head)return;
 const dark=d.documentElement.dataset.theme==='dark';
 if(!doc.getElementById('slEmbeddedThemeControl')){
   const style=doc.createElement('style');
   style.id='slEmbeddedThemeControl';
   style.textContent='header button[aria-label="Theme / Tema"]{display:none!important}';
   doc.head.appendChild(style);
 }
 doc.body.classList.toggle('tdNight',dark);
 doc.body.classList.toggle('night',dark);
 if(doc.body.classList.contains('obsidian')&&!dark)doc.body.classList.remove('obsidian');
 doc.documentElement.dataset.theme=dark?'dark':'light';
}
function refresh(){
 // Run for direct guided lesson routes as well as Today's Learning.
 d.querySelectorAll('iframe#voiceLesson,iframe#locker55').forEach(syncEmbeddedTheme);
 const hero=d.querySelector('#gl-root .todayHero');
 if(reading&&(!reading.isConnected||!hero||reading.ownerDocument!==d&&!reading.ownerDocument.defaultView?.frameElement?.isConnected)){
  reading=null;w.speechSynthesis.cancel();
 }
 if(!hero)return;
 const main=hero.closest('.cm-main'),es=hero.lang==='es';
 const frame=main.querySelector('#voiceLesson,#locker55');
 const doc=frame?frame.contentDocument:d;
 if(!doc?.body)return;
 if(frame&&!subdocs.has(doc)){
   subdocs.add(doc);addStyle(doc,coverCSS);
   doc.body.classList.add('tdFrame');
   new MutationObserver(schedule).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 }
 const area=frame?doc:main;
 const cover=area.querySelector('.cover78:not([hidden])');
 if(cover)enhance(cover,es);
 const label=cover?.querySelector('.label78')?.textContent||main.querySelector('.top79 .step79')?.textContent||'';
 const m=label.match(/(\d+)\s*\/\s*(\d+)/);
 const lr=main.querySelector('.lr-lesson'),meter=hero.querySelector('.todayMeter');
 const total=m?+m[2]:lr?lr.querySelectorAll('.lr-dot').length+(lr.classList.contains('lesson79')?1:0):0;
 const at=m?+m[1]:lr?Math.min(+lr.dataset.lrIndex+1,total):0;
 if(!at||!total){if(!meter.hidden)meter.hidden=true;return}
 const txt=es?'Aprende · Paso '+at+' de '+total:'Learn · Step '+at+' of '+total;
 if(meter.firstChild.textContent!==txt)meter.firstChild.textContent=txt;
 if(meter.hidden)meter.hidden=false;
 meter.style.setProperty('--meter',100*at/total+'%');
}
let pending=false;
function schedule(){if(!pending){pending=true;w.requestAnimationFrame(()=>{pending=false;refresh()})}}
const watch=new MutationObserver(schedule);
watch.observe(d.getElementById('sl2')||d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
watch.observe(d.documentElement,{attributes:true,attributeFilter:['data-theme']});
d.addEventListener('load',e=>{if(e.target.id==='voiceLesson'||e.target.id==='locker55')schedule()},true);
w.SLToday={roster,pathway,banner};
})(typeof window==='undefined'?{}:window);
