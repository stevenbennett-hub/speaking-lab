// Preview lesson deck. TV cabinet and transport styles from speechtube.html.
(() => {
'use strict';
// SpeechTube editorial registry. Review the exact cut again when replacing any ID.
// Levels 0, 1, 2 = general, context, guided. Provisional desktop review, see docs/SpeechTube.md.
(() => {
 const records=new Map();
 const groups=[
  [0,"","",["fhTGZBJ5cB0","XPAOVf2WUjU","_Tc4e1KH0UU","CVSb8y8l5zs","HUW4G_N8nns","I84cCvWv1rE","A8yJV8AK9h4","UCZfNoYEJKg","LRrL5gSkfzY","xNTQs4znLWM","gWVrThmVfH0","73KU15FU9SM","FFMz8JRg8Y8","swFo0J6L314","WqDTZDLjpZI","EgimID6nsNI","9ZZTYhMNy3E","PT7zmTdQ04A","vYsfXkXUNsM","Sp73-t-74oM","o_Rnz2PI5Bc","xJpbemMjqQo","3BI6P5t5VOE","FlwK184i5dY","0Pyf89VsNmg","CYnt8Fag1Ac","Gc9g6VeVJcM","sogJXiaBM8Q","GuiombHG2eI","6BR6Sfl_-9Y","SWSqT8kd7XA","pheFazCxk00","QweBLfuNppo","NeRwyDWMxAo","RTLiagZo5Aw","pigfAFg6Y4M","CEtvq1vjwHM","wJC-p8mp0UE","S-zA1AiFn-E","TuDxSLO_EZk","7vfl40UVQxI","SoYeuW3TVpM","sxr9Py_OZ3M","Bv2riS8rMUg","6Oqpl00wmBE","oJDvnaLgev0","2e0tXi8ctWo","iBCEz4Y5soY","e3RXTWnk6qM","kxsDz2e7Z8Q","wAWwpjvY-JQ","H_Sf8AMfAkQ","JEWCK4Uatyc","XEdkXabqLM0","zn9yguZ6OyI","ms7RJ6rsZ3c","RKuszWdhjks","KTCUIT-ZrRk","sNTRdkbqrcE","UK-NGy-TDs8","8DezU-CX1iM","0mqA0H7QV1w","mm4KkTOt9mk","vZEB4TY-YZg","1B7h-yTETUM","Vsk31wtIp34","pBd7AJk1drY","bPDIk5-hkII","1gzYIXOnX58","XjPovQpqRzM","esY1WNrwtlI","NQ1Rg9xLz2E","D3dup5NA9Y0","J0fnvQklI-4","fSEj-I1S7Hs","QfLu8dPfo0s","ePiZc5yP7KA","PwPqu4xTuu0","DpfY66ccoFU","CDcYiyF5eLc","LtE2I6jsung","eWynt87PaJ0","KfHHu9lhMPI","UT57461TmXc","B0vGDfuWhfI","6BHQWGw8QNY","inP76rkYUso","noEF6Vlyuuk","B8HftK28Y5I","sIILBeUrYLk","gnI0RhtE9jY","FPflRNJAW8k","sdz8XTNttdc","H01lM0iB5JQ","7aLzIx66IlY","sFCrU8j_1u4","FUeATU_84Xk","vFddM7p2zH4","iIp0SDrlYQc","R-XjloOKl60","RwWCovEPkdI","32GNoW5Ey9g","O3hqXO3pIrk","DcEVMs1UFp8","4rT8-gbkqCE","dZap_QlwlKw","xxVUB4g2IUI","BYQXYVwa4YE","crsf6cBksdU","e3qIkXm2e1g","NjO9osHbkPo","6gsK9C6y9kM","fEcmAEpVZSA","c5gBnjVUYC8","UGhk7H0n_Cc","_McpxHQvp_s","xgfytJNcHN4","3KQAWZZcEzM","IWQhUedHyKk","cIdUmy4CyK8","dYFV9dDgbLE","Z7T8yxGVsK0","GS6WufTavxI","k5y85b7lYIc","cj1rYOsc8Gc","Ig2t8upjtn0","Idk-ZU4ciE8","cytEeIChQrg","z6RHQC3WfYM","rOlfH4MgiLM","3T-ijQKbmms","iQV9CAJWlVY","g6zBmBUOMhY","VAb2ZO4tKoc","-E6d_kZ-QPY","dtnRtZWkc08","VHhtB7y6Hk0","XiYpD4wDfN8","JfMG06nOJ_4","rWxGAogqr4M","Jg_mtJ95Olc","zaZBgqfEa1E","2LM9i7Klwt4","GfDMu7d3UaQ","hgkyvuteji0","GTyfQkxAcUg","ECQhj3j2fm8","SlBe85RHTPk","ScNMlHzlBrM","ARFM7PhPhrg","Btj94IHVc6I","7F2C5Z49zCo","RgmwgG2B9G8","Hc3CzrBuF8g","HGV81MfeMpI","h0VesrxpscE","80UVjkcxGmA","eIho2S0ZahI","-FOCpMAww28","XX6AFtF4dYg","VoniHhIIiGs","9zZH0XKOM3s","Nj-hdQMa3uA","4qxl8AdW8GQ","NZseFG4p__4","NdrJX5b4R-0","oCTk6xzO0Ks","Juv_T-rtZ4Y","Sob09Kt7YL8","wVX9ztwjY4U","ad1","ad2","ad3","ad4","ad5","ad6"]],
  [1,"Lincoln honors soldiers killed in the Civil War.","Lincoln rinde homenaje a los soldados que murieron en la Guerra Civil de EE. UU.",["Mn4pUQmimOc","avVwQXIUpYM"]],
  [1,"Roosevelt describes the attack on Pearl Harbor and loss of life.","Roosevelt describe el ataque a Pearl Harbor y la pérdida de vidas.",["cnCkUY7jJ6k"]],
  [1,"The historical context includes civil war in Guatemala and violence against Indigenous communities.","El contexto histórico incluye la guerra civil en Guatemala y la violencia contra los pueblos indígenas.",["menchu","0Ua4KrxODr0"]],
  [1,"The historical context includes slavery, violence and the separation of families.","El contexto histórico incluye la esclavitud, la violencia y la separación de familias.",["NBe5qbnkqoM","4vr_vKsk_h8","c1xIWIFslGc","XmsNGrkbHm4","07cispyOhWQ","c-Hi5atFHEg","SMCkdSU2kXc","Dv7YhVKFqbQ","q-HfiryNoXY"]],
  [1,"This address mourns the seven crew members who died in the space shuttle disaster.","Este discurso recuerda a los siete tripulantes que murieron en el accidente del transbordador espacial.",["OkJZDxX4w6k"]],
  [1,"The historical context includes discrimination and threats against LGBTQ+ people.","El contexto histórico incluye la discriminación y las amenazas contra las personas LGBTQ+.",["P7wpvL9q4fc","NJcUnXTaCgU","HiEjGdnWiZU"]],
  [1,"The historical context includes racism, segregation or unequal treatment under the law.","El contexto histórico incluye el racismo, la segregación o el trato desigual ante la ley.",["MZpIZUsyHZg","lUzlBmlMw3E","QKXhX73tFaM","OPBOVemLhO8","Ns5NMHTk-yY","cPG6rBlMPPo","VMACKNh5MuY","McneFCdHUn0","kAZdZFa3OkI","dKku0AfTs0c","TGOEED_MexI","V3NvXzFOb6w","Xh2IU9EWwFw","OI3zsRTgYHE","ZRzPx86MTsw","-VE0-ynbg4A","JcQ2yOCQwoA","BOLmUyBFBqs","q-qlS_J4Mho","NE-QbDQ_ro4","9VINtKSpbXw","rkZxfhEQT3w","K2T-lrPSVso","VQTMNGo3_Cw","76kS_7qanH8"]],
  [1,"Malala survived a shooting for defending girls’ right to education. Her speeches address violence against children.","Malala sobrevivió a un ataque a tiros por defender el derecho de las niñas a estudiar. Sus discursos abordan la violencia contra la niñez.",["3rNhZu3ttIU","c2DHzlkUI6s"]],
  [1,"Civil rights protesters faced racist threats and police violence as they demanded equal rights.","Quienes exigían la igualdad de derechos enfrentaron amenazas racistas y violencia policial.",["5NvPhiuGZ6I","Rd5MoUk-VXM","vW8IsNGEDmQ","F-ZkDiOxdhg","k6QJAGacJyU"]],
  [2,"Hamer’s testimony describes a beating in jail, racist insults and threats over voting rights.","El testimonio de Hamer describe una golpiza en la cárcel, insultos racistas y amenazas por defender el derecho al voto.",["07PwNVCZCcY","1EcrotlsH_8","abULMt8wtPU"]],
  [1,"King speaks about mortality. On YouTube, stop at 2:33 before the report on his assassination.","King habla de la muerte. En YouTube, detén el video en el minuto 2:33 antes del informe sobre su asesinato.",["zgVrlx68v-0"]],
  [1,"The historical context includes racist violence and the assassination of a civil rights leader.","El contexto histórico incluye la violencia racista y el asesinato de un líder de los derechos civiles.",["v5YWS_fYREw","3ank52Zi_S0","tFh4OloaJMo","nRWX204yeyg"]],
  [1,"This 1964 clip focuses on voting power. The full speech uses charged racial language and discusses firearms and armed self-defense. How does Malcolm X create urgency?","Este fragmento de 1964 se centra en el poder del voto. El discurso completo usa expresiones raciales fuertes y aborda las armas de fuego y la defensa propia armada. ¿Cómo transmite Malcolm X un sentido de urgencia?",["LIy1310vNJ8"]],
  [2,"The 1964 speech uses charged racial language and discusses political violence, firearms and armed self-defense. Listen for how Malcolm X urges his audience to act.","El discurso de 1964 usa expresiones raciales fuertes y aborda la violencia política, las armas de fuego y la defensa propia armada. Fíjate en cómo Malcolm X anima al público a actuar.",["F36JI0fhiE4"]],
  [1,"The speaker reflects on serious illness or facing death.","El orador reflexiona sobre una enfermedad grave o la posibilidad de morir.",["UF8uR6Z6KLc","nNLKPaThYkE","SHKzH6zR8xE"]],
  [1,"Adichie discusses stereotypes, poverty and the harm caused by reducing people to one story.","Adichie habla de los estereotipos, la pobreza y el daño que causa reducir la vida de alguien a una sola historia.",["D9Ihs241zeg"]],
  [1,"Watson discusses gender inequality and mentions suicide.","Watson habla de la desigualdad de género y menciona el suicidio.",["gkjW9PZBRfk"]],
  [1,"The Cold War context includes military conflict and the threat of nuclear war.","El contexto de la Guerra Fría incluye conflictos militares y la amenaza de una guerra nuclear.",["tnEbFJY4MZk","5MDFX-dNtsM"]],
  [1,"This address describes the September 11 attacks, deaths and grief.","Este discurso describe los atentados del 11 de septiembre, las muertes y el duelo.",["WA8-KEnfWbQ"]],
  [1,"Apartheid in South Africa involved enforced racial segregation, imprisonment and violence.","El apartheid en Sudáfrica implicó segregación racial impuesta por ley, encarcelamiento y violencia.",["vU_JEw14MlQ","5cDZEU6hlQk","8_gyL3o6dIs","PyfOrbO0xf4"]],
  [2,"Wiesel recalls the Holocaust, concentration camps and the deaths of civilians and children.","Wiesel recuerda el Holocausto, los campos de concentración y la muerte de civiles y menores.",["ldylvNscW54"]],
  [1,"Kennedy announces Dr. King’s assassination and discusses racial violence and grief.","Kennedy anuncia el asesinato del Dr. King y habla de la violencia racial y el duelo.",["_bDlET_gK68"]],
  [2,"Clinton describes violence against women and girls, including sexual violence.","Clinton describe la violencia contra las mujeres y las niñas, incluida la violencia sexual.",["L7evFMipVZE"]],
  [1,"Thunberg speaks about death, suffering and the climate crisis.","Thunberg habla de muertes, sufrimiento y la crisis climática.",["TMrtLsQbaok"]],
  [1,"The historical context includes political violence and people forced to leave their homes.","El contexto histórico incluye la violencia política y el desplazamiento forzado.",["3uRbIC27YCM","pqrpAue1TQc","vonv5J_Jix4","dVcnOe0k4t4","c56CMXhQakU","OH48JOLfSlA"]],
  [1,"The historical context includes armed conflict or military intervention.","El contexto histórico incluye conflictos armados o intervenciones militares.",["N0Wmh4DEfaM","wxuxFg_8nkI","rjcHx_zUzSw","TLr2ybbfoHE","b6yUyVcuCEk","UgXjLFNDQPQ"]],
  [1,"The full address contains strong language and a reference to suicide. This recording is edited.","El discurso completo contiene lenguaje fuerte y una referencia al suicidio. Esta grabación es una versión editada.",["eC7xzavzEKY"]],
  [1,"This person’s life ended suddenly. The biography may touch on death and grief.","Esta persona murió de forma repentina. La biografía puede abordar la muerte y el duelo.",["IPMJ9UgkBgQ","DvdAfRMgtUw","p2TUiyj3VC0","lAnJmeSODSQ","wckEiKzCBqc","4Ix41L7iWjc"]],
  [1,"This work involves hunger and the effects of war or disasters on families.","Esta labor aborda el hambre y los efectos de las guerras o los desastres en las familias.",["XDnryKd85Nk"]],
  [1,"The historical context includes reproductive health and sterilization without consent.","El contexto histórico incluye la salud reproductiva y la esterilización sin consentimiento.",["R773iAXXIt0"]],
  [1,"The biography may address serious injury and recovery.","La biografía puede abordar lesiones graves y la recuperación.",["B9XYtPqWLB4","GqYGIWWTURk"]],
  [1,"This artist’s or athlete’s life story includes substance use or addiction.","La historia de esta figura del arte o del deporte incluye el consumo de sustancias o la adicción.",["JX02QQXfb_o","eKsOSwbaOLY","M9ZxmcIrYe8","rwzjAnrlKS0","yh4X6p_8nyI","Sbmz3slZgxI"]],
  [2,"This account of combat may describe injuries and deaths during war.","Este relato de combate puede describir heridas y muertes durante la guerra.",["1ECkB2k93pU","z6gwLy04e28"]],
  [1,"The artwork may include disturbing images of violence or death.","Las obras pueden incluir imágenes perturbadoras de violencia o muerte.",["URH5ionrwM4","fKMYvKAaoxQ","57lrZZt4Cc0"]],
  [2,"Angelou’s life story includes childhood sexual abuse. Check which excerpt to use.","La historia de Angelou incluye abuso sexual en la infancia. Consulta qué fragmento debes usar.",["LyHqafC740Q"]],
  [1,"Students faced racist insults and threats when schools began to integrate.","Estudiantes sufrieron insultos y amenazas racistas cuando empezó la integración escolar.",["FU0luYWpsvg","ym8rdtq-KBE"]],
  [1,"The historical context includes racist violence and protests against police brutality.","El contexto histórico incluye la violencia racista y las protestas contra la brutalidad policial.",["6yHasRRpgMw","9tVFDCe2eHw","5x8hjkn0cR4"]],
  [2,"Wells investigated lynchings, the racist murders of Black people by mobs.","Wells investigó linchamientos, asesinatos racistas de personas negras cometidos por multitudes.",["fygjGXnaV9w"]],
  [2,"The history of this uprising includes slavery, killings and executions.","La historia de esta rebelión incluye esclavitud, asesinatos y ejecuciones.",["dtOiAE_g6R8"]],
  [2,"This external recording needs a teacher’s review before independent use.","El docente debe revisar esta grabación externa antes de que la veas por tu cuenta.",["49Y4cEXPtUE"]]
 ];
 for(const [level,en,es,ids] of groups)for(const id of ids)records.set(id,[level,en,es]);
 const labels=[['General Audience','Para todo público'],['Historical Context & Content Advisory','Contexto histórico y aviso de contenido'],['Teacher-Guided Viewing','Con la guía de tu docente']];
 const colors=[['#116044','#e2f7ee','#25906c'],['#694300','#fff5d9','#c18a1b'],['#822e0a','#fff0e6','#d75b1c']];
 window.SLViewing=(id,es)=>{
   const lang=es?1:0;
   const [level,en,spanish]=records.get(id)||[2,'This selection is pending review.','Esta selección está pendiente de revisión.'];
   const [ink,bg,line]=colors[level];
   const action=level===2?['Wait for your teacher before watching.','Espera las indicaciones de tu docente antes de ver el video.'][lang]:'';
   const message=[action,es?spanish:en].filter(Boolean).join(' ');
   return '<div data-notr data-viewing="'+level+'" role="note" lang="'+(es?'es':'en')+'" style="box-sizing:border-box;width:100%;min-width:0;margin:4px 0 12px;border-radius:10px;border-inline-start:4px solid '+line+';background:'+bg+';color:'+ink+';padding:9px 13px;text-align:start;overflow-wrap:anywhere;font:500 15px/1.45 system-ui,sans-serif"><strong style="display:block;color:inherit;font-size:14px">'+labels[level][lang]+'</strong>'+message+'</div>';
 };
})();

if(document.currentScript?.hasAttribute('data-notices-only'))return;
const host='https://www.youtube-nocookie.com';
const css=`
.tv{width:100%;background:repeating-linear-gradient(100deg,#6b3f22 0 7px,#7c4a2a 7px 15px,#71432450 15px 17px),#6b3f22;border-radius:22px;padding:clamp(12px,3vw,20px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(10px,2vw,16px);box-shadow:inset 0 2px 0 #ffffff30,inset 0 -6px 0 #00000040,0 18px 0 -6px #00000040}
.bezel{background:#2a2622;border-radius:18px;padding:clamp(6px,1.6vw,12px);box-shadow:inset 0 0 0 2px #0006}
.screen{position:relative;aspect-ratio:3/2;border-radius:22px;overflow:hidden;background:#0b0d10}
.screen::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 30% 20%,#ffffff22,transparent 45%),repeating-linear-gradient(0deg,#0000 0 2px,#0000002a 2px 3px);border-radius:inherit}
.screen.video{border-radius:6px}.screen.video::after{display:none}   /* nothing may cover the YouTube player */
.screen iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.panel{display:grid;align-content:start;gap:12px;padding-top:6px}
.knob{width:clamp(22px,3.4vw,34px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8d3c8,#8b857a 60%,#5d584f);box-shadow:0 2px 0 #0005}
.grill{width:clamp(22px,3.4vw,34px);height:60px;background:repeating-linear-gradient(0deg,#3b2414 0 3px,#0000 3px 6px);border-radius:4px}
.feet{display:flex;justify-content:space-between;width:80%;height:10px}.feet i{width:18%;background:var(--wood2);border-radius:0 0 6px 6px}
.vcr{width:94%;margin-top:14px;background:linear-gradient(#c9ccd0,#a7abb1);border-radius:8px;padding:12px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 16px;align-items:center;color:#1d2024;box-shadow:inset 0 1px 0 #fff8,0 8px 0 -3px #0004}
.vcr.thunk{animation:thunk .22s}@keyframes thunk{30%{transform:translateY(2px)}60%{transform:translateY(-1px)}}
.slot{height:34px;border-radius:5px;background:#060607;box-shadow:inset 0 4px 6px #000;position:relative;perspective:200px}
.flap{position:absolute;inset:2px;border-radius:4px;background:linear-gradient(#3a3d43,#26282c);transform-origin:50% 0;transition:transform .18s ease-out;display:grid;place-items:center}
.flap::after{content:"";width:40%;height:3px;border-radius:2px;background:#55595f}
.slot.open .flap{transform:rotateX(-78deg)}
.vcr .row{display:flex;gap:10px;align-items:center;justify-content:end}
.lcd{font:700 18px/1 ui-monospace,Consolas,monospace;background:#16211f;color:#9fe3d6;padding:7px 8px;border-radius:4px;min-width:92px;text-align:center}
.rec{width:10px;height:10px;border-radius:50%;background:#5a1e14}.loaded .rec{background:var(--rec);box-shadow:0 0 6px var(--rec)}
.eject{border:0;background:#2a2d32;color:#eef0f2;border-radius:6px;min-height:44px;padding:0 14px;font-weight:600;cursor:pointer}.eject:disabled{opacity:.5;cursor:default}
.vcr :focus-visible{outline-color:#7a2a00}
.deck{grid-column:1/-1;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.transport{display:flex;gap:5px;flex:1 0 235px}
.transport button{flex:1;border:1px solid #131619;background:linear-gradient(#40464d,#272a2e);color:white;font:700 .92rem/1 system-ui,sans-serif;border-radius:5px;box-shadow:inset 0 1px #ffffff45,0 3px #171a1d;cursor:pointer;min-height:44px;padding:0 3px;white-space:nowrap}
.transport #togglePlay{flex:1.45;color:#aef7e6}
.transport button:hover:enabled{background:#1a3435}
.transport button:active:enabled{transform:translateY(2px);box-shadow:0 1px #171a1d}
:host{display:block;max-width:780px;margin:1rem auto;container-type:inline-size;font:500 1rem/1.45 system-ui;color:inherit}
*{box-sizing:border-box}
:host([hidden]),[hidden]{display:none!important}
button{font:inherit;cursor:pointer;color:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #df8111;outline-offset:3px}
.screen{aspect-ratio:16/9;min-height:200px;display:grid;align-items:center}
::slotted(video){width:100%;max-height:100%;display:block}
.deck{justify-content:space-between}.transport{flex:1 1 240px}
.brand{font:bold 12px monospace;letter-spacing:1px}
.tapes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr));gap:12px}
.tape{display:flex;gap:12px;align-items:center;border:3px solid transparent;background:#ece9ff;color:#231e44;border-radius:12px;text-align:left;padding:10px}
.tape:nth-child(even){background:#dcf5ee;color:#143e39}
.tape[aria-pressed=true]{border-color:#6545cd;box-shadow:0 2px 0 #39258f}
.tape small{display:block;font-weight:600}
.tape svg{width:62px;flex:none;border-radius:5px}
.start{width:100%;height:100%;border:0;background:radial-gradient(ellipse,#28315c,#0b0d1e);color:white;padding:12px;font-weight:700}
.start b{display:block;color:#9feedf;letter-spacing:.16em;font:700 14px monospace;margin-bottom:12px}
.start span{display:block;margin:12px auto;background:#6742ce;width:fit-content;padding:10px 24px;border-radius:25px}
.start:focus-visible{outline-offset:-5px}
.under{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:18px 0}
a{color:inherit}.skip{background:#5437b5;color:white;border:0;border-radius:9px;padding:10px 15px}
.try{border-inline-start:5px solid #22ac98;padding:10px 16px;background:#20ad9815;border-radius:6px}
@container(max-width:480px){.panel,.slot{display:none}.tv,.vcr{grid-template-columns:minmax(0,1fr);width:100%;padding:8px}.vcr .row{justify-content:space-between}.transport button{font-size:13px}.screen{aspect-ratio:auto;height:max(200px,52cqw)}}
`;
function makeDeck(items,video){
 const es=document.documentElement.lang.startsWith('es'),t=(a,b)=>es?b:a;
 const el=document.createElement('lesson-tv'),root=el.attachShadow({mode:'open'}),q=s=>root.querySelector(s);
 root.innerHTML=`<style>${css}.set{display:grid;justify-items:center}.loaded .rec{background:#fc5134}</style>
 <div class="tapes"></div><p aria-live="polite"></p>
 <div class="set"><div class="notice" style="width:100%;min-width:0"></div>
 <div class="tv"><div class="bezel"><div class="screen">
 <button type="button" class="start"><b>SPEECHTUBE · ${t('LEARNING COLLECTION','COLECCIÓN EDUCATIVA')}</b><strong></strong><span>▶ ${t('Play','Reproducir')}</span></button><slot></slot></div></div>
 <div class="panel" aria-hidden="true"><div class="knob"></div><div class="knob"></div><div class="grill"></div></div></div>
 <div class="vcr"><div class="slot"><div class="flap"></div></div>
 <div class="row"><span class="rec"></span><span class="lcd" aria-hidden="true">0:00</span><button type="button" class="eject">⏏ ${t('Eject','Expulsar')}</button></div>
 <div class="deck"><div class="brand">SPEECHTUBE · VHS</div><div class="transport">
 <button type="button" aria-label="${t('Rewind 10 seconds','Retroceder 10 segundos')}">◀◀ 10 s</button>
 <button type="button" id="togglePlay"></button>
 <button type="button" aria-label="${t('Forward 10 seconds','Avanzar 10 segundos')}">10 s ▶▶</button></div></div></div></div>
 <div class="under"><button type="button" class="skip">${t('Skip to practice','Ir a la práctica')} ↓</button>
 <a target="_blank" rel="noopener noreferrer">${t('Open on YouTube','Abrir en YouTube')} ↗</a></div>
 <div role="status" hidden>${t('Having trouble? Use the YouTube link below the controls.','Si el video no funciona, usa el enlace de YouTube debajo de los controles.')}</div>
 <div class="try" tabindex="-1"><b>${t('Try it now','Pruébalo ahora')}</b><div></div></div>`;
 const screen=q('.screen'),start=q('.start'),lcd=q('.lcd'),help=q('[role=status]');
 const [back,play,next]=root.querySelectorAll('.transport button');
 let current,frame,ping,late,ready=false,playing=false,time=0,duration=Infinity;
 function sync(){
   lcd.textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
   play.textContent=playing?t('Ⅱ Pause','Ⅱ Pausa'):t('▶ Play','▶ Reproducir');
   back.disabled=next.disabled=!ready;
   play.disabled=!!frame&&!ready;
   q('.eject').disabled=!frame&&!video;
   q('.vcr').classList.toggle('loaded',!!frame||!!video);
 }
 function send(func,args=[]){
   frame?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args,id:'tv',channel:'widget'}),host);
 }
 function stop(){
   clearInterval(ping);clearTimeout(late);window.removeEventListener('message',receive);
   frame?.remove();frame=null;ready=playing=false;time=0;duration=Infinity;
   help.hidden=true;screen.classList.remove('video');start.hidden=false;sync();
 }
 function receive(e){
   if(e.origin!==host||e.source!==frame?.contentWindow)return;
   let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
   if(!['initialDelivery','infoDelivery','onReady','onStateChange','onError'].includes(d?.event))return;
   clearInterval(ping);clearTimeout(late);
   if(d.event==='onError'){stop();help.hidden=false;return}
   if(!ready){ready=true;help.hidden=true;for(const name of ['onStateChange','onError'])send('addEventListener',[name])}
   const info=d.info??{},state=d.event==='onStateChange'?info:info.playerState;
   if(Number.isFinite(state))playing=state===1||state===3;
   if(Number.isFinite(info.currentTime))time=info.currentTime;
   if(info.duration>0)duration=info.duration;
   sync();
 }
 function load(){
   if(frame)return;
   start.hidden=true;screen.classList.add('video');
   frame=document.createElement('iframe');frame.title=current.title+' (YouTube)';
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
   frame.referrerPolicy='strict-origin-when-cross-origin';
   const lang=es?'es':'en';
   frame.src=host+'/embed/'+current.id+'?'+new URLSearchParams({autoplay:1,rel:0,playsinline:1,cc_load_policy:1,cc_lang_pref:lang,hl:lang,enablejsapi:1,origin:location.origin,start:current.start||0});
   window.addEventListener('message',receive);screen.append(frame);sync();frame.focus();
   ping=setInterval(()=>frame?.contentWindow?.postMessage(JSON.stringify({event:'listening',id:'tv',channel:'widget'}),host),500);
   late=setTimeout(()=>{clearInterval(ping);help.hidden=false},12000);
 }
 function jump(n){
   time=Math.max(0,Math.min(duration,time+n));
   if(video)video.currentTime=time;else send('seekTo',[time,true]);sync();
 }
 back.onclick=()=>jump(-10);next.onclick=()=>jump(10);
 play.onclick=()=>{
   if(video){if(video.paused)video.play().catch(()=>{});else video.pause()}
   else if(frame)send(playing?'pauseVideo':'playVideo');else load();
 };
 start.onclick=load;
 q('.eject').onclick=()=>{if(video){video.pause();video.currentTime=0}else{stop();start.focus()}};
 el.dispose=stop;
 if(video){
   q('.notice').innerHTML=window.SLViewing('ad'+video.dataset.case,es);
   for(const sel of ['.tapes','p','.under','.try','.start'])q(sel).hidden=true;
   screen.classList.add('video');q('.eject').textContent=t('↺ Reset','↺ Reiniciar');
   const update=()=>{el.hidden=video.hidden;time=video.currentTime;duration=video.duration||Infinity;playing=!video.paused;ready=video.readyState>0;sync()};
   for(const ev of ['timeupdate','play','pause','loadedmetadata','ended'])video.addEventListener(ev,update);
   new MutationObserver(update).observe(video,{attributes:true,attributeFilter:['hidden']});
   video.before(el);el.append(video);update();return el;
 }
 function select(item){
   stop();current=item;
   q('.notice').innerHTML=window.SLViewing(item.id,es);
   q('.start strong').textContent=item.title;
   q('a').href=item.url;
   q('p').textContent=t('Before you watch','Antes de ver el video')+' · '+item.prompt;
   q('.try div').textContent=item.action;
   [...q('.tapes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(items[i]===item)));
 }
 q('.skip').onclick=()=>{if(frame)stop();q('.try').focus();q('.try').scrollIntoView({block:'center'})};
 items.forEach((item,i)=>{
   const b=document.createElement('button');b.type='button';b.className='tape';
   b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 64 80"><rect width="64" height="80" fill="#171930"/><path fill="${i%2?'#4dd7bd':'#b3a4ff'}" d="M0 0H64V50L0 65Z"/><g fill="none" stroke="#20213b" stroke-width="3" stroke-linecap="round">${i%2?'<path d="M5 27H16L22 11L30 43L39 17L45 27H59"/>':'<rect x="25" y="9" width="14" height="24" rx="7"/><path d="M19 24A13 13 0 0 0 45 24M32 37V46M24 46H40"/>'}</g><g fill="white"><circle cx="13" cy="69" r="5"/><circle cx="51" cy="69" r="5"/><path d="M22 67H42V71H22Z"/></g></svg><div><small></small><b></b></div>`;
   b.querySelector('small').textContent='VHS '+String(i+1).padStart(2,'0')+' · '+item.name;
   b.querySelector('b').textContent=item.title;b.onclick=()=>select(item);q('.tapes').append(b);
 });
 select(items[0]);return el;
}
customElements.define('lesson-tv',class extends HTMLElement{disconnectedCallback(){this.dispose?.()}});
function tape(a){
 const url=new URL(a.href),id=url.hostname==='youtu.be'?url.pathname.slice(1):url.searchParams.get('v')||url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
 if(!/^(?:www\.|m\.)?youtube(?:-nocookie)?\.com$|^youtu\.be$/.test(url.hostname)||!id||!/^[-\w]{11}$/.test(id))return;
 const stamp=url.searchParams.get('t')||url.searchParams.get('start')||'0';
 const start=/^\d+$/.test(stamp)?Number(stamp):['h','m','s'].reduce((n,k,i)=>n+Number(stamp.match(new RegExp('(\\d+)'+k))?.[1]||0)*[3600,60,1][i],0);
 return {id,url:a.href,start};
}
function enhance(node){
 for(const lead of node.querySelectorAll('.m1b-rsec .sl2-small')){
   if(lead.childElementCount===0&&lead.textContent.includes('YouTube'))lead.textContent=lead.textContent.replace('Videos open on YouTube in a new tab.', 'Choose a video to open SpeechTube.').replace('Los videos se abren en YouTube en una pestaña nueva (en inglés).','Elige un video para abrir SpeechTube (videos en inglés).');
 }
 const watch=node.closest('#watch')||node.querySelector('#watch');
 const pair=watch?.querySelector('.pair');
 const es=document.documentElement.lang.startsWith('es');
 if(pair){
   const items=[...pair.querySelectorAll('.tile')].map(tile=>({...tape(tile.querySelector('a')),name:tile.querySelector('small').textContent,title:tile.querySelector('h3').textContent,prompt:tile.querySelector('p').textContent,action:tile.querySelector('p:last-child').lastChild.textContent}));
   if(items.length&&items.every(i=>i.id)){
     watch.querySelector('p').textContent=es?'Elige una cinta o pasa a la práctica. Sigue las indicaciones del profesor para usar el audio.':'Choose a tape or go straight to practice. Follow your teacher’s directions for sound.';
     pair.replaceWith(makeDeck(items));
   }
 }
 for(const v of node.matches('video')?[node]:node.querySelectorAll('video')){
   if(!v.closest('lesson-tv')&&v.id!=='welcomeVid'&&!v.autoplay)makeDeck([],v);
 }
}
new MutationObserver(records=>{
 for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1&&node.isConnected)enhance(node);
}).observe(document.body,{childList:true,subtree:true});
enhance(document.body);
// Course links keep their original destinations for modified clicks and the fallback.
document.addEventListener('click',e=>{
 if(e.composedPath().some(n=>n.localName==="lesson-tv"))return;
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const item=tape(a);if(!item)return;
 const es=document.documentElement.lang.startsWith('es');
 item.name='SpeechTube';item.title=a.innerText.replace('↗','').trim()||'SpeechTube';
 item.prompt=es?'¿Qué hace la persona para mantener tu atención?':'What does the speaker do to hold your attention?';
 item.action=es?'Prueba esa técnica con la primera frase de tu discurso.':'Try that technique with the first line of your speech.';
 const dialog=document.createElement('dialog'),close=document.createElement('button');
 dialog.style.cssText='width:min(92vw,830px);max-height:90dvh;border:0;border-radius:18px;padding:18px;background:Canvas;color:CanvasText';
 dialog.setAttribute('aria-label','SpeechTube');close.type='button';close.textContent=es?'✕ Cerrar':'✕ Close';
 close.onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();a.focus()};
 dialog.append(close,makeDeck([item]));document.body.append(dialog);dialog.showModal();e.preventDefault();
},true);
})();
