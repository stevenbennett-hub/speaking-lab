/* Speech of the Week (speechtube.html; Dec 22, 2026; development preview). One tape a week, Monday to Sunday, Central Time.
   The list starts with the week of January 4, 2027 and then repeats, so the same date always shows the same speech.
   The day comes from js/schedule.js, including the preview's ?date=. k = a tape in SpeechTube; device = a Rhetoric in Action page.
   Optional: nothing is assigned, stored or scored. Original wording [English, Español]; Spanish awaits a fluent review. */
(function (root) {
  "use strict";
  var START = "2027-01-04", LIST = [
    { k: "gettysburg", device: "tricolon", about: ["In 1863, Lincoln spoke at the dedication of a cemetery for Union soldiers.", "En 1863, Lincoln habló en la dedicación de un cementerio para soldados de la Unión."], ask: ["What do Lincoln’s listeners need to hear, and which language choice helps?", "¿Qué necesita escuchar el público de Lincoln y qué recurso del lenguaje le ayuda a comunicarlo?"] },
    { k: "moon", device: "anaphora", about: ["Kennedy asked the country to back a hard, expensive goal. The tape is a short clip; the full speech is linked.", "Kennedy pidió al país que apoyara una meta difícil y costosa. La cinta es un clip corto; el discurso completo está enlazado."], ask: ["What does Kennedy repeat, and how does it serve his purpose?", "¿Qué repite Kennedy y cómo ayuda eso a su propósito?"] },
    { k: "dream", device: "simile", text: 1, about: ["King spoke at the 1963 March on Washington. The tape leaves out the dream passage, so use the full text.", "King habló en la Marcha sobre Washington de 1963. La cinta no incluye el pasaje del sueño; usa el texto completo."], ask: ["In the full text, which words does King repeat? What do they ask listeners to imagine?", "En el texto completo, ¿qué palabras repite King? ¿Qué invitan a imaginar?"] },
    { k: "sotomayor", about: ["Senators had to decide whether to confirm Sotomayor to the U.S. Supreme Court.", "Los senadores debían decidir si confirmaban a Sotomayor para la Corte Suprema de EE. UU."], ask: ["Which detail makes her sound credible? Why does it work?", "¿Qué detalle le da credibilidad? ¿Por qué funciona?"] },
    { k: "douglass", device: "rhetorical-question", about: ["Douglass was invited to speak about the Fourth of July while slavery was still legal in much of the country.", "Invitaron a Douglass a hablar del 4 de julio cuando la esclavitud aún era legal en gran parte del país."], ask: ["Which question would be hardest for his audience to ignore? Why?", "¿Qué pregunta sería más difícil de ignorar para su público? ¿Por qué?"] },
    { k: "maathai", about: ["Maathai led women in Kenya who planted trees to meet everyday needs.", "Maathai dirigió a mujeres de Kenia que plantaron árboles para cubrir necesidades diarias."], ask: ["Which story from her life helps a worldwide audience see the problem?", "¿Qué historia de su vida ayuda a un público mundial a ver el problema?"] },
    { k: "santos", about: ["Santos accepted the Nobel Peace Prize weeks after Colombia signed a revised peace agreement. This tape is in Spanish.", "Santos recibió el Nobel de la Paz semanas después de que Colombia firmara un acuerdo revisado. Esta cinta está en español."], ask: ["How does one person’s story make a national conflict easier to understand?", "¿Cómo ayuda la historia de una persona a entender un conflicto nacional?"] },
    { k: "vargas-llosa", about: ["Vargas Llosa looks back at the stories and family that made him a writer. This tape is in Spanish.", "Vargas Llosa recuerda los relatos y la familia que lo hicieron escritor. Esta cinta está en español."], ask: ["Which memory shows why reading matters to him?", "¿Qué recuerdo muestra por qué le importa la lectura?"] }
  ];
  /** { item, from, to } for an ISO date, using the shared schedule engine's Monday. */
  function weekOf(day) {
    var S = root.SLSchedule, mon = S.monOf(day), n = Math.round((Date.parse(mon + "T12:00:00Z") - Date.parse(START + "T12:00:00Z")) / 6048e5);
    return { item: LIST[((n % LIST.length) + LIST.length) % LIST.length], from: mon, to: S.addDays(mon, 6) };
  }
  root.SLSpeechWeek = { list: LIST, weekOf: weekOf, current: function (date) { root.SLSchedule.setPreviewDate(date); return weekOf(root.SLSchedule.chicagoToday()); } };
})(typeof window !== "undefined" ? window : this);
