// Quote Vault • elective practice only. Original wording and Spanish study translations stay separate.
(function(){
'use strict';
const rows=[
 [
  0,
  "Henry Wadsworth Longfellow",
  "Learn to labor and to wait.",
  "Aprende a trabajar y a esperar.",
  "A Psalm of Life · 1839",
  "https://poets.org/poem/psalm-life/print",
  "Progress takes effort and patience.",
  "Avanzar requiere esfuerzo y paciencia.",
  3,
  "Our first rehearsal is a beginning. Give the work time.",
  "El primer ensayo es un comienzo. Demos tiempo al proceso."
 ],
 [
  1,
  "William Ernest Henley",
  "My head is bloody, but unbowed.",
  "Tengo la cabeza ensangrentada, pero en alto.",
  "Invictus · stanza 2",
  "https://poets.org/poem/invictus/print",
  "The speaker is hurt and still refuses to surrender.",
  "La voz del poema expresa dolor y se niega a rendirse.",
  3,
  "We can acknowledge the loss and still walk back onto the field.",
  "Podemos reconocer la derrota y volver a la cancha."
 ],
 [
  2,
  "United Nations General Assembly",
  "All human beings are born free and equal in dignity and rights.",
  "Todos los seres humanos nacen libres e iguales en dignidad y derechos.",
  "Universal Declaration of Human Rights · art. 1 · 1948",
  "https://www.un.org/en/about-us/universal-declaration-of-human-rights",
  "Every person deserves equal respect from birth.",
  "Toda persona merece el mismo respeto desde que nace.",
  0,
  "What would equal dignity look like in our cafeteria?",
  "¿Cómo se vería la igualdad en dignidad en nuestro comedor escolar?"
 ],
 [
  3,
  "Martin Luther King Jr.",
  "Intelligence plus character—that is the goal of true education.",
  "Inteligencia más carácter, esa es la meta de la verdadera educación.",
  "The Purpose of Education · 1947",
  "https://kinginstitute.stanford.edu/king-papers/documents/purpose-education",
  "King connects thinking skills with ethical choices.",
  "King relaciona el pensamiento con las decisiones éticas.",
  0,
  "Should a report card tell us anything about honesty?",
  "¿Debería una boleta de calificaciones decirnos algo sobre la honestidad?"
 ],
 [
  4,
  "Walt Whitman",
  "I celebrate myself, and sing myself,",
  "Me celebro y me canto,",
  "Song of Myself · §1 (1892)",
  "https://www.poetryfoundation.org/poems/45477/song-of-myself-1892-version",
  "The speaker takes pride in his own story.",
  "El hablante se enorgullece de su historia.",
  0,
  "What part of your story deserves a celebration?",
  "¿Qué parte de tu historia merece una celebración?"
 ],
 [
  5,
  "John F. Kennedy",
  "ask not what your country can do for you--ask what you can do for your country.",
  "no preguntes qué puede hacer tu país por ti, pregunta qué puedes hacer tú por tu país.",
  "Inaugural Address · 1961",
  "https://avalon.law.yale.edu/20th_century/kennedy.asp",
  "Kennedy asks citizens to think about what they can give.",
  "Kennedy pide pensar en lo que podemos aportar.",
  4,
  "Choose one way to serve our neighborhood this weekend.",
  "Elige una forma de ayudar a nuestro barrio este fin de semana."
 ],
 [
  6,
  "William Blake",
  "Gave thee such a tender voice,",
  "Te dio una voz tan tierna,",
  "The Lamb · stanza 1",
  "https://www.poetryfoundation.org/poems/43670/the-lamb-56d222765a3e1",
  "A child hears gentleness in a lamb’s voice.",
  "Un niño oye ternura en la voz de un cordero.",
  0,
  "Whose voice makes you feel safe?",
  "¿Qué voz te hace sentir a salvo?"
 ],
 [
  7,
  "Audre Lorde",
  "So it is better to speak",
  "Así que es mejor hablar",
  "A Litany for Survival · 1978",
  "https://www.poetryfoundation.org/poems/147275/a-litany-for-survival",
  "Silence offers no guarantee of safety for people facing oppression.",
  "El silencio no garantiza la seguridad de quienes sufren opresión.",
  4,
  "Send one concern to the students who represent you.",
  "Comunica una inquietud a los estudiantes que te representan."
 ],
 [
  8,
  "William Shakespeare",
  "Give every man thy ear, but few thy voice.",
  "Escucha a todos, pero habla solo a unos pocos.",
  "Hamlet · Polonius, 1.3",
  "https://www.folger.edu/explore/shakespeares-works/hamlet/read/1/3/",
  "Polonius advises his son to listen widely and speak selectively.",
  "Polonio aconseja a su hijo escuchar a todos y elegir cuándo hablar.",
  4,
  "In our next debate, summarize your partner’s point before answering.",
  "En el próximo debate, resume la idea de tu compañero antes de responder."
 ],
 [
  9,
  "William Shakespeare",
  "There is a tide in the affairs of men Which, taken at the flood, leads on to fortune",
  "Hay una marea en los asuntos humanos que, si se aprovecha en su punto más alto, lleva al éxito.",
  "Julius Caesar · Brutus, 4.3",
  "https://www.folger.edu/blogs/shakespeare-and-beyond/famous-quotes-from-julius-caesar/",
  "Brutus compares a brief opportunity to high tide.",
  "Bruto compara una oportunidad breve con la marea alta.",
  4,
  "Our chance to speak is at Thursday’s meeting. Join us.",
  "Podemos hablar en la reunión del jueves. Acompáñanos."
 ],
 [
  10,
  "Mark Twain",
  "cauliflower is nothing but cabbage with a college education.",
  "la coliflor es solo una col con estudios universitarios.",
  "Pudd’nhead Wilson’s Calendar · training",
  "https://www.gutenberg.org/files/61338/61338-h/61338-h.htm",
  "Twain turns a vegetable into a graduate to poke fun at status.",
  "Twain convierte una verdura en graduada para burlarse del prestigio.",
  0,
  "What does a diploma really change about a person?",
  "¿Qué cambia de verdad un diploma en una persona?"
 ],
 [
  11,
  "William Shakespeare",
  "the poet’s pen Turns them to shapes and gives to airy nothing A local habitation and a name.",
  "la pluma del poeta les da forma y le da a la nada un lugar y un nombre.",
  "A Midsummer Night’s Dream · Theseus, 5.1",
  "https://www.folger.edu/explore/shakespeares-works/a-midsummer-nights-dream/quotes/",
  "Theseus describes how a writer makes an idea feel real.",
  "Teseo describe cómo un escritor hace que una idea parezca real.",
  2,
  "Let me give our imagined neighborhood a street and a name.",
  "Voy a darle una calle y un nombre a nuestro barrio imaginario."
 ],
 [
  0,
  "Langston Hughes",
  "Hold fast to dreams",
  "Aférrate a tus sueños",
  "Dreams · opening line",
  "https://poets.org/poem/dreams",
  "The speaker urges us to protect our ambitions.",
  "La voz del poema nos anima a cuidar nuestras aspiraciones.",
  4,
  "Write down one step toward a dream you almost gave up.",
  "Anota un paso hacia un sueño que casi abandonaste."
 ],
 [
  1,
  "Langston Hughes",
  "Life for me ain’t been no crystal stair.",
  "Para mí, la vida no ha sido una escalera de cristal.",
  "Mother to Son · line 2",
  "https://poets.org/poem/mother-son/print",
  "A mother pictures her hardships as a rough climb.",
  "Una madre compara sus dificultades con una subida difícil.",
  0,
  "Who taught you how to keep climbing when the steps got steep?",
  "¿Quién te enseñó a seguir subiendo cuando aumentó la pendiente?"
 ],
 [
  2,
  "Langston Hughes",
  "I, too, am America.",
  "Yo también soy Estados Unidos.",
  "I, Too · final line",
  "https://poets.org/poem/i-too",
  "The Black speaker claims his place in a country that excludes him.",
  "El hablante negro reclama su lugar en un país que lo excluye.",
  3,
  "Our history belongs to everyone who helped shape it.",
  "Nuestra historia pertenece a todas las personas que ayudaron a forjarla."
 ],
 [
  3,
  "Emily Dickinson",
  "There is no Frigate like a Book To take us Lands away",
  "No hay fragata como un libro para llevarnos a tierras lejanas",
  "There is no frigate like a book · lines 1–2",
  "https://poets.org/poem/there-no-frigate-book-1263",
  "Reading can take us somewhere we have never been.",
  "La lectura puede llevarnos a lugares que nunca hemos visitado.",
  3,
  "Our library gives every student a way to travel.",
  "Nuestra biblioteca ofrece a cada estudiante una forma de viajar."
 ],
 [
  4,
  "Langston Hughes",
  "My soul has grown deep like the rivers.",
  "Mi alma se ha vuelto profunda como los ríos.",
  "The Negro Speaks of Rivers · final line",
  "https://www.poetryfoundation.org/poems/44428/the-negro-speaks-of-rivers",
  "A river connects the speaker’s identity to generations of Black history.",
  "Un río conecta la identidad del hablante con generaciones de historia negra.",
  3,
  "Our stories reach further back than our own memories.",
  "Nuestras historias se remontan más allá de nuestros recuerdos."
 ],
 [
  5,
  "Franklin D. Roosevelt",
  "a leadership which aims at a larger good",
  "un liderazgo que busca un bien mayor",
  "First Inaugural Address · 1933",
  "https://avalon.law.yale.edu/20th_century/froos1.asp",
  "Roosevelt calls for leaders to look beyond personal gain.",
  "Roosevelt pide que los líderes piensen más allá del beneficio propio.",
  2,
  "Whose interests does our team captain represent?",
  "¿A quién representa la capitana de nuestro equipo?"
 ],
 [
  6,
  "Robert Hayden",
  "No one ever thanked him.",
  "Nadie le dio las gracias jamás.",
  "Those Winter Sundays · stanza 1",
  "https://www.poetryfoundation.org/poems/46461/those-winter-sundays",
  "A father’s quiet work goes unnoticed.",
  "El esfuerzo silencioso de un padre pasa desapercibido.",
  4,
  "Thank someone today for a task you usually take for granted.",
  "Agradece hoy a alguien una tarea que sueles dar por hecha."
 ],
 [
  7,
  "Langston Hughes",
  "It never was America to me.",
  "Para mí nunca fue América.",
  "Let America Be America Again · first parenthesis",
  "https://www.poetryfoundation.org/poems/147907/let-america-be-america-again",
  "A second voice challenges the poem’s ideal picture of America.",
  "Una segunda voz cuestiona la imagen ideal del país que presenta el poema.",
  2,
  "Now let’s hear from the people that promise left out.",
  "Ahora escuchemos a quienes quedaron fuera de esa promesa."
 ],
 [
  8,
  "William Shakespeare",
  "Brevity is the soul of wit.",
  "La brevedad es el alma del ingenio.",
  "Hamlet · Polonius, 2.2",
  "https://www.folger.edu/blogs/shakespeare-and-beyond/famous-quotes-from-hamlet/",
  "A long-winded character praises short answers.",
  "Un personaje que habla demasiado elogia las respuestas breves.",
  0,
  "Can we explain our proposal in one sentence?",
  "¿Podemos explicar nuestra propuesta en una oración?"
 ],
 [
  9,
  "William Shakespeare",
  "Tomorrow and tomorrow and tomorrow",
  "Mañana y mañana y mañana",
  "Macbeth · Macbeth, 5.5",
  "https://www.folger.edu/blogs/shakespeare-and-beyond/famous-quotes-from-macbeth/",
  "Macbeth repeats a word to make time feel painfully slow.",
  "Macbeth repite una palabra para mostrar lo lento que pasa el tiempo.",
  1,
  "Hear how repetition makes us feel the wait?",
  "¿Oyen cómo la repetición nos hace sentir la espera?"
 ],
 [
  10,
  "Jane Austen",
  "I hope I never ridicule what is wise or good.",
  "Espero nunca ridiculizar lo que es sabio o bueno.",
  "Pride and Prejudice · Elizabeth, ch. 11",
  "https://www.gutenberg.org/files/1342/1342-h/1342-h",
  "Elizabeth draws a line between teasing and cruelty.",
  "Elizabeth pone límites a las burlas.",
  4,
  "Before sharing a joke, ask who might pay for the laugh.",
  "Antes de compartir un chiste, piensa quién podría pagar el precio de la risa."
 ],
 [
  11,
  "Oscar Wilde",
  "All art is quite useless.",
  "Todo arte es completamente inútil.",
  "The Picture of Dorian Gray · preface",
  "https://www.gutenberg.org/files/174/174-h/174-h.htm",
  "Wilde challenges the idea that art needs a practical purpose.",
  "Wilde cuestiona la idea de que el arte necesite una función práctica.",
  0,
  "Does a mural need to solve a problem to belong in our school?",
  "¿Un mural necesita resolver un problema para tener un lugar en la escuela?"
 ],
 [
  0,
  "Rudyard Kipling",
  "If you can meet with triumph and disaster And treat those two impostors just the same",
  "Si puedes enfrentarte al triunfo y al desastre y tratar igual a esos dos impostores",
  "If— · stanza 2",
  "https://poets.org/poem/if",
  "One result can give a misleading picture of your worth.",
  "Un solo resultado puede dar una idea falsa de lo que vales.",
  2,
  "So how do we handle the day after a win or a loss?",
  "Entonces, ¿cómo afrontamos el día después de ganar o perder?"
 ],
 [
  1,
  "Emily Dickinson",
  "Hope is the thing with feathers That perches in the soul",
  "La esperanza es ese ser con plumas que se posa en el alma",
  "Hope is the thing with feathers · lines 1–2",
  "https://poets.org/poem/hope-thing-feathers-254/print",
  "A tiny bird represents hope that stays with us.",
  "Un pajarito representa la esperanza que nos acompaña.",
  2,
  "What kept that small hope alive during recovery?",
  "¿Qué mantuvo viva esa pequeña esperanza durante la recuperación?"
 ],
 [
  2,
  "Second Continental Congress",
  "We hold these truths to be self-evident, that all men are created equal",
  "Sostenemos que estas verdades son evidentes, que todos los hombres son creados iguales",
  "Declaration of Independence · 1776",
  "https://www.archives.gov/founding-docs/declaration-transcript",
  "The promise of equality coexisted with slavery.",
  "La promesa de igualdad coexistió con la esclavitud.",
  2,
  "Who was left out of that promise in 1776?",
  "¿A quiénes dejó fuera esa promesa en 1776?"
 ],
 [
  3,
  "Frederick Douglass",
  "From that moment, I understood the pathway from slavery to freedom.",
  "Desde ese momento, comprendí el camino de la esclavitud a la libertad.",
  "Narrative of the Life of Frederick Douglass · ch. VI · 1845",
  "https://www.gutenberg.org/files/23/23-h/23-h.htm",
  "Being forbidden to read showed Douglass the power of literacy.",
  "La prohibición de leer le reveló a Douglass el poder de la lectura.",
  1,
  "His account helps explain why enslavers tried to control access to books.",
  "Su relato explica por qué los esclavistas intentaron controlar el acceso a los libros."
 ],
 [
  4,
  "Emily Dickinson",
  "I'm Nobody! Who are you?",
  "¡Soy Nadie! ¿Quién eres tú?",
  "I'm Nobody! Who are you? · 260",
  "https://www.poetryfoundation.org/poems/1647321/im-nobody-who-are-you",
  "The speaker finds a friend in being unknown.",
  "La hablante encuentra amistad en el anonimato.",
  0,
  "How would you introduce yourself without a single label?",
  "¿Cómo te presentarías sin usar ninguna etiqueta?"
 ],
 [
  5,
  "Harry S. Truman",
  "I accept with humility the honor which the American people have conferred upon me.",
  "Acepto con humildad el honor que me ha conferido el pueblo estadounidense.",
  "Inaugural Address · 1949",
  "https://avalon.law.yale.edu/20th_century/truman.asp",
  "Truman presents leadership as a gift from voters.",
  "Truman presenta el liderazgo como un honor que le otorgan los votantes.",
  1,
  "Notice how he gives the voters credit in his opening.",
  "Fíjense en cómo reconoce a los votantes al comenzar."
 ],
 [
  6,
  "Li-Young Lee",
  "my father recited a story in a low voice.",
  "mi padre contó una historia en voz baja.",
  "The Gift · opening lines",
  "https://www.poetryfoundation.org/poems/43010/the-gift-56d221adc12b8",
  "A father calms his child while removing a splinter.",
  "Un padre calma a su hijo mientras le saca una astilla.",
  1,
  "His soft voice gives us a concrete example of care.",
  "Su voz suave nos da un ejemplo concreto de cariño."
 ],
 [
  7,
  "Margaret Walker",
  "let a people loving freedom come to growth.",
  "que crezca un pueblo que ama la libertad.",
  "For My People · Poetry (1937)",
  "https://www.poetryfoundation.org/poetrymagazine/poems/21850/for-my-people",
  "Walker imagines a future where a community can flourish.",
  "Walker imagina un futuro en el que una comunidad pueda prosperar.",
  3,
  "The future of this neighborhood belongs to the people growing up here.",
  "El futuro de este barrio pertenece a quienes crecen aquí."
 ],
 [
  8,
  "William Shakespeare",
  "More matter with less art.",
  "Más contenido y menos adornos.",
  "Hamlet · Gertrude, 2.2",
  "https://www.folger.edu/explore/shakespeares-works/hamlet/read/",
  "The queen wants Polonius to get to the point.",
  "La reina quiere que Polonio vaya al grano.",
  2,
  "Here’s what the new schedule would actually change.",
  "Veamos qué cambiaría en realidad con el nuevo horario."
 ],
 [
  9,
  "Benjamin Franklin",
  "Lost time is never found again",
  "El tiempo perdido nunca se recupera.",
  "The Way to Wealth · 1758",
  "https://www.gutenberg.org/files/43855/43855-h/43855-h.htm",
  "Franklin reminds readers that time cannot be replaced.",
  "Franklin recuerda que el tiempo es irremplazable.",
  4,
  "Set aside ten minutes tonight for your first rehearsal.",
  "Reserva diez minutos esta noche para tu primer ensayo."
 ],
 [
  10,
  "Oscar Wilde",
  "The truth is rarely pure and never simple.",
  "La verdad rara vez es pura y nunca es sencilla.",
  "The Importance of Being Earnest · Algernon, act 1",
  "https://www.gutenberg.org/files/844/844-h/844-h.htm",
  "Algernon twists a familiar phrase to question easy answers.",
  "Algernon juega con una frase conocida para cuestionar las respuestas fáciles.",
  2,
  "Now let’s hear the other side of that viral story.",
  "Escuchemos ahora la otra versión de esa historia viral."
 ],
 [
  11,
  "Lewis Carroll",
  "Why, sometimes I’ve believed as many as six impossible things before breakfast.",
  "Pues a veces he creído hasta seis cosas imposibles antes del desayuno.",
  "Through the Looking-Glass · White Queen, ch. 5",
  "https://www.gutenberg.org/files/12/12-h/12-h.htm",
  "The Queen treats imagination as a skill to practice.",
  "La Reina trata la imaginación como una habilidad que se practica.",
  4,
  "Sketch three unlikely designs before choosing a realistic one.",
  "Dibuja tres diseños improbables antes de elegir uno realista."
 ],
 [
  0,
  "Alfred, Lord Tennyson",
  "To strive, to seek, to find, and not to yield.",
  "Esforzarse, buscar, encontrar y no rendirse.",
  "Ulysses · final line",
  "https://poets.org/poem/ulysses",
  "An aging voyager still wants to explore.",
  "Un viajero mayor aún quiere explorar.",
  3,
  "Graduation leaves us with a new question. What will we explore next?",
  "Al graduarnos surge otra pregunta. ¿Qué exploraremos ahora?"
 ],
 [
  1,
  "Maya Angelou",
  "But still, like dust, I’ll rise.",
  "Aun así, como el polvo, me levantaré.",
  "Still I Rise · stanza 1",
  "https://poets.org/poem/still-i-rise",
  "The speaker rejects attempts to keep her down.",
  "La voz del poema se resiste a quienes quieren humillarla.",
  3,
  "Let our response to exclusion be to show up again together.",
  "Respondamos a la exclusión volviendo a presentarnos en grupo."
 ],
 [
  2,
  "Earl Warren",
  "Separate educational facilities are inherently unequal.",
  "Los centros educativos separados son desiguales por naturaleza.",
  "Brown v. Board of Education · 1954",
  "https://www.archives.gov/milestone-documents/brown-v-board-of-education",
  "The Court rejected racial segregation in public schools.",
  "La Corte rechazó la segregación racial en las escuelas públicas.",
  1,
  "This ruling helps explain why the Topeka case mattered across the country.",
  "Este fallo ayuda a explicar por qué el caso de Topeka importó en todo el país."
 ],
 [
  3,
  "Francis Bacon",
  "Studies serve for delight, for ornament, and for ability.",
  "Los estudios sirven para el disfrute, el adorno y el desarrollo de habilidades.",
  "Of Studies · 1625",
  "https://www.gutenberg.org/files/56463/56463-h/56463-h.htm",
  "Study can bring joy, enrich conversation and sharpen judgment.",
  "Estudiar puede dar placer, enriquecer la conversación y afinar el juicio.",
  2,
  "Which of those benefits do we miss when we study only for a test?",
  "¿Cuál de esos beneficios perdemos al estudiar solo para un examen?"
 ],
 [
  4,
  "Paul Laurence Dunbar",
  "With torn and bleeding hearts we smile,",
  "Con corazones desgarrados y sangrantes sonreímos,",
  "We Wear the Mask · stanza 1",
  "https://www.poetryfoundation.org/poems/44203/we-wear-the-mask",
  "A public smile can hide deep pain.",
  "Una sonrisa en público puede ocultar un gran dolor.",
  1,
  "That contrast helps explain the mask in the poem’s title.",
  "Ese contraste explica la máscara del título."
 ],
 [
  5,
  "Dwight D. Eisenhower",
  "The potential for the disastrous rise of misplaced power exists and will persist.",
  "El peligro de que el poder en manos equivocadas crezca de forma desastrosa existe y persistirá.",
  "Farewell Address · 1961",
  "https://www.archives.gov/milestone-documents/president-dwight-d-eisenhowers-farewell-address",
  "Eisenhower warns of unchecked military and industrial influence.",
  "Eisenhower advierte del peligro de la influencia militar e industrial sin control.",
  0,
  "Who gets to question a powerful leader?",
  "¿Quién puede cuestionar a un líder poderoso?"
 ],
 [
  6,
  "Naomi Shihab Nye",
  "The minute she heard any words she knew, however poorly used, she stopped crying.",
  "En cuanto oyó palabras conocidas, por mal que se usaran, dejó de llorar.",
  "Gate A-4 · airport encounter",
  "https://poets.org/poem/gate-4/print",
  "Hearing a familiar language comforts a stranded traveler.",
  "Oír un idioma conocido consuela a una viajera en apuros.",
  2,
  "That moment reminds me of the first time someone greeted me in my language.",
  "Eso me recuerda la primera vez que alguien me saludó en mi idioma."
 ],
 [
  7,
  "William Wordsworth",
  "Getting and spending, we lay waste our powers;",
  "Al ganar y gastar, desperdiciamos nuestras fuerzas,",
  "The World Is Too Much With Us · line 2",
  "https://www.poetryfoundation.org/poems/45564/the-world-is-too-much-with-us",
  "The poet worries that chasing money draws us away from nature.",
  "Al poeta le preocupa que buscar dinero nos aleje de la naturaleza.",
  0,
  "When did you last spend an afternoon outside without buying anything?",
  "¿Cuándo fue la última vez que pasaste una tarde al aire libre sin comprar nada?"
 ],
 [
  8,
  "Francis Bacon",
  "Reading maketh a full man; conference a ready man; and writing an exact man",
  "La lectura nos da conocimientos, la conversación nos da agilidad y la escritura nos da precisión.",
  "Of Studies · Essays, 1625",
  "https://www.gutenberg.org/cache/epub/56463/pg56463-images.html",
  "Bacon links discussion to quick thinking.",
  "Bacon relaciona el diálogo con la agilidad mental.",
  1,
  "That idea explains why our debate team practices unscripted questions.",
  "Esa idea explica por qué nuestro equipo practica preguntas sin guion."
 ],
 [
  9,
  "William Blake",
  "The busy bee has no time for sorrow.",
  "La abeja ocupada no tiene tiempo para la tristeza.",
  "The Marriage of Heaven and Hell · Proverbs of Hell",
  "https://www.gutenberg.org/cache/epub/45315/pg45315-images.html",
  "Blake imagines activity crowding out sadness.",
  "Blake imagina que la actividad no deja espacio para la tristeza.",
  0,
  "What feelings do we miss when we stay busy all day?",
  "¿Qué emociones pasamos por alto al estar ocupados todo el día?"
 ],
 [
  10,
  "Lewis Carroll",
  "She generally gave herself very good advice, (though she very seldom followed it)",
  "Solía darse muy buenos consejos, aunque rara vez los seguía.",
  "Alice’s Adventures in Wonderland · ch. 1",
  "https://www.gutenberg.org/files/11/11-h/11-h.htm",
  "Alice knows what to do and struggles to do it.",
  "Alicia sabe qué hacer y le cuesta hacerlo.",
  0,
  "I give excellent advice on studying early. Ask when I started this speech.",
  "Doy excelentes consejos sobre estudiar con tiempo. Pregúntenme cuándo empecé este discurso."
 ],
 [
  11,
  "Arthur Conan Doyle",
  "You see, but you do not observe.",
  "Ves, pero no observas.",
  "A Scandal in Bohemia · Holmes to Watson",
  "https://www.gutenberg.org/files/1661/1661-h/1661-h.htm",
  "Holmes separates noticing details from simply looking.",
  "Holmes distingue entre fijarse en los detalles y limitarse a mirar.",
  4,
  "Watch how people use the hallway before redesigning it.",
  "Observa cómo usa la gente el pasillo antes de rediseñarlo."
 ],
 [
  0,
  "Robert Frost",
  "Two roads diverged in a yellow wood",
  "Dos caminos se separaban en un bosque amarillo",
  "The Road Not Taken · opening line",
  "https://poets.org/poem/road-not-taken",
  "The traveler must choose without knowing the outcome.",
  "El viajero debe elegir sin saber qué pasará.",
  0,
  "What if you had to pick a career before trying either option?",
  "¿Y si tuvieras que elegir una carrera sin probar ninguna de las dos opciones?"
 ],
 [
  1,
  "Claude McKay",
  "Though far outnumbered, let us show us brave",
  "Aunque seamos muchos menos, mostremos nuestro valor",
  "If We Must Die · line 10",
  "https://poets.org/poem/if-we-must-die",
  "A threatened group finds courage in solidarity.",
  "Un grupo amenazado encuentra valor en la solidaridad.",
  4,
  "When a classmate faces a crowd alone, stand beside them.",
  "Cuando alguien de tu clase se enfrente a un grupo a solas, ponte a su lado."
 ],
 [
  2,
  "U.S. Constitution",
  "shall not be denied or abridged by the United States or by any State on account of sex.",
  "ni Estados Unidos ni ningún estado podrán negarlo ni restringirlo por motivos de sexo.",
  "19th Amendment · 1920 · excerpt on voting rights",
  "https://www.archives.gov/milestone-documents/19th-amendment",
  "The amendment bars voting restrictions based on sex.",
  "La enmienda prohíbe restringir el voto por motivos de sexo.",
  1,
  "Yet many women still faced barriers at the polls. Let’s look at one.",
  "Aun así, muchas mujeres seguían enfrentando obstáculos para votar. Veamos uno."
 ],
 [
  3,
  "Barack Obama",
  "Don't be afraid to ask questions.",
  "No tengas miedo de hacer preguntas.",
  "National address to schoolchildren · 2009",
  "https://obamawhitehouse.archives.gov/the-press-office/remarks-president-a-national-address-americas-schoolchildren",
  "Asking for clarification helps us learn.",
  "Pedir una aclaración nos ayuda a aprender.",
  4,
  "Before class ends, ask about one idea that still feels unclear.",
  "Antes de que termine la clase, pregunta por una idea que aún no entiendas."
 ],
 [
  4,
  "John Clare",
  "I am! yet what I am who cares, or knows?",
  "¡Existo! Pero ¿a quién le importa lo que soy y quién lo sabe?",
  "I Am! · opening line",
  "https://www.poetryfoundation.org/poems/43948/i-am",
  "The speaker wonders who really knows him.",
  "El hablante se pregunta quién lo conoce de verdad.",
  2,
  "Knowing my name is only the beginning of knowing me.",
  "Saber mi nombre es apenas el primer paso para conocerme."
 ],
 [
  5,
  "Ellen Johnson Sirleaf",
  "With such a distinction comes great responsibility.",
  "Una distinción así conlleva una gran responsabilidad.",
  "Nobel Lecture · 2011",
  "https://www.nobelprize.org/uploads/2018/06/johnson_sirleaf-lecture_en.pdf",
  "Winning a prize creates a duty to others.",
  "Ganar un premio conlleva un deber hacia los demás.",
  3,
  "Our real work starts after the awards ceremony.",
  "Nuestro verdadero trabajo empieza después de la entrega de premios."
 ],
 [
  6,
  "William Blake",
  "For Mercy has a human heart,",
  "Pues la misericordia tiene un corazón humano,",
  "The Divine Image · stanza 3",
  "https://poets.org/poem/divine-image",
  "Blake gives mercy a body we can picture.",
  "Blake le da a la misericordia un cuerpo que podemos imaginar.",
  1,
  "Giving mercy a heart turns an idea into a living presence.",
  "Darle un corazón a la misericordia convierte una idea en algo vivo."
 ],
 [
  7,
  "William Blake",
  "Marks of weakness, marks of woe.",
  "Señales de debilidad, señales de dolor.",
  "London · stanza 1",
  "https://www.poetryfoundation.org/poems/43673/london-56d222777e969",
  "Blake sees the city’s problems on people’s faces.",
  "Blake ve los problemas de la ciudad en los rostros de la gente.",
  1,
  "Repeating that first word makes the suffering seem everywhere.",
  "Repetir la primera palabra hace que el sufrimiento parezca estar en todas partes."
 ],
 [
  8,
  "Lewis Carroll",
  "it means just what I choose it to mean—neither more nor less.",
  "significa exactamente lo que yo decido que signifique, ni más ni menos.",
  "Through the Looking-Glass · Humpty Dumpty, ch. 6",
  "https://www.gutenberg.org/files/12/12-h/12-h.htm",
  "Humpty Dumpty thinks he alone controls a word’s meaning.",
  "Humpty Dumpty cree que solo él decide qué significa una palabra.",
  0,
  "When we say “fair,” do we all mean the same thing?",
  "Cuando decimos «justo», ¿todos entendemos lo mismo?"
 ],
 [
  9,
  "Louisa May Alcott",
  "Mercy me, how time does fly!",
  "¡Dios mío, cómo vuela el tiempo!",
  "Little Women · late in Part Two",
  "https://www.gutenberg.org/files/514/514-h/514-h.htm",
  "A familiar exclamation captures the surprise of growing older.",
  "Una exclamación familiar expresa la sorpresa de ver pasar los años.",
  3,
  "Our first day feels close, yet here we are at graduation.",
  "Parece que ayer fue nuestro primer día y ya estamos en la graduación."
 ],
 [
  10,
  "Mark Twain",
  "Work consists of whatever a body is obliged to do, and that Play consists of whatever a body is not obliged to do.",
  "El trabajo consiste en lo que uno está obligado a hacer y el juego en lo que uno hace sin obligación.",
  "The Adventures of Tom Sawyer · ch. 2",
  "https://www.gutenberg.org/files/74/74-h/74-h.htm",
  "Tom makes painting a fence seem like a privilege.",
  "Tom hace que pintar una cerca parezca un privilegio.",
  1,
  "That fence shows how choice can turn a chore into a game.",
  "Esa cerca muestra cómo poder elegir convierte una tarea en un juego."
 ],
 [
  11,
  "Georgia Douglas Johnson",
  "The heart of a woman goes forth with the dawn, As a lone bird, soft winging, so restlessly on,",
  "El corazón de una mujer sale al amanecer como un ave solitaria que vuela con suavidad y sin descanso,",
  "The Heart of a Woman · opening lines",
  "https://poets.org/poem/heart-woman",
  "Johnson gives a restless heart wings.",
  "Johnson le da alas a un corazón inquieto.",
  4,
  "Choose an animal to capture how you feel before a speech.",
  "Elige un animal que represente cómo te sientes antes de dar un discurso."
 ],
 [
  0,
  "Steve Jobs",
  "And the only way to do great work is to love what you do.",
  "Y la única forma de hacer un gran trabajo es amar lo que haces.",
  "Stanford commencement · 2005",
  "https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says",
  "Jobs credits his love of the work for his persistence.",
  "Jobs atribuye su perseverancia al amor por su trabajo.",
  1,
  "His story shows why interest matters when a project gets difficult.",
  "Su historia muestra por qué importa el interés cuando un proyecto se complica."
 ],
 [
  1,
  "J. K. Rowling",
  "And so rock bottom became the solid foundation on which I rebuilt my life.",
  "Y así, tocar fondo se convirtió en la base firme sobre la que reconstruí mi vida.",
  "Harvard commencement · 2008",
  "https://news.harvard.edu/gazette/story/2008/06/text-of-j-k-rowling-speech/",
  "Rowling describes rebuilding after failure.",
  "Rowling describe cómo volvió a empezar tras fracasar.",
  1,
  "Her experience offers one example of finding direction after a setback.",
  "Su experiencia muestra cómo encontrar un rumbo tras un tropiezo."
 ],
 [
  2,
  "U.S. Constitution",
  "nor deny to any person within its jurisdiction the equal protection of the laws.",
  "ni negar a ninguna persona bajo su jurisdicción la protección igualitaria de las leyes.",
  "14th Amendment · § 1 · 1868",
  "https://www.archives.gov/milestone-documents/14th-amendment",
  "This clause requires states to protect people equally under law.",
  "Esta cláusula exige a los estados proteger a todas las personas por igual ante la ley.",
  2,
  "How did families use that promise to challenge school segregation?",
  "¿Cómo usaron las familias esa promesa para cuestionar la segregación escolar?"
 ],
 [
  3,
  "Earl Warren",
  "It is the very foundation of good citizenship.",
  "Es el fundamento mismo de la buena ciudadanía.",
  "Brown v. Board of Education · 1954 · on education",
  "https://www.archives.gov/milestone-documents/brown-v-board-of-education",
  "Warren links schooling with civic participation.",
  "Warren vincula la educación con la participación ciudadana.",
  2,
  "Where do we learn to weigh both sides of a public issue?",
  "¿Dónde aprendemos a evaluar ambos lados de un asunto público?"
 ],
 [
  4,
  "Langston Hughes",
  "I wonder if it’s that simple?",
  "Me pregunto si será tan sencillo.",
  "Theme for English B · writing assignment",
  "https://www.poetryfoundation.org/poems/47880/theme-for-english-b",
  "A student questions how easy it is to write honestly about himself.",
  "Un estudiante duda que sea fácil escribir sobre sí mismo con sinceridad.",
  0,
  "How much of yourself can you fit on one page?",
  "¿Cuánto de ti cabe en una página?"
 ],
 [
  5,
  "Michelle Obama",
  "Are you going to throw up your hands and say that progress will never come?",
  "¿Van a darse por vencidos y decir que el progreso nunca llegará?",
  "Jackson State University Commencement · 2016",
  "https://obamawhitehouse.archives.gov/the-press-office/2016/04/23/remarks-first-lady-jackson-state-university-commencement/",
  "Obama challenges graduates to respond to injustice.",
  "Obama reta a los graduados a responder ante la injusticia.",
  4,
  "Bring one solution to our student council meeting.",
  "Trae una solución a nuestra reunión del consejo estudiantil."
 ],
 [
  6,
  "Naomi Shihab Nye",
  "This man carries the world’s most sensitive cargo",
  "Este hombre lleva la carga más delicada del mundo",
  "Shoulders · Red Suitcase (1994)",
  "https://poets.org/poem/shoulders/embed",
  "A sleeping child shows how much trust care requires.",
  "Un niño dormido muestra la confianza que implica dejarse cuidar.",
  0,
  "When has someone trusted you to keep them safe?",
  "¿Cuándo ha confiado alguien en ti para que lo protejas?"
 ],
 [
  7,
  "Bill Clinton",
  "we will work to shape change, lest it engulf us.",
  "trabajaremos para dar forma al cambio antes de que nos arrastre.",
  "First Inaugural Address · 1993",
  "https://avalon.law.yale.edu/20th_century/clinton1.asp",
  "Clinton calls for a role in directing change.",
  "Clinton propone participar en el rumbo del cambio.",
  4,
  "Help write the new policy while it is still a draft.",
  "Ayuda a redactar la nueva norma mientras siga siendo un borrador."
 ],
 [
  8,
  "Emily Dickinson",
  "Tell all the truth but tell it slant",
  "Di toda la verdad, pero cuéntala de forma indirecta.",
  "Tell all the truth but tell it slant · poem 1263",
  "https://www.poetryfoundation.org/poems/56824/tell-all-the-truth-but-tell-it-slant-1263",
  "A story can help listeners face a difficult truth.",
  "Un relato puede ayudar al público a afrontar una verdad difícil.",
  2,
  "To explain the cost of bullying, let me start with one lunch period.",
  "Para explicar el daño del acoso, empezaré con lo que pasó durante un almuerzo."
 ],
 [
  9,
  "Edna St. Vincent Millay",
  "My candle burns at both ends; It will not last the night;",
  "Mi vela arde por ambos extremos y no durará toda la noche.",
  "First Fig · opening lines",
  "https://poets.org/poem/first-fig",
  "An intense life can be brilliant and short.",
  "Una vida intensa puede ser brillante y breve.",
  0,
  "How long can we keep up a schedule that leaves five hours for sleep?",
  "¿Cuánto aguantaremos con un horario que solo deja cinco horas para dormir?"
 ],
 [
  10,
  "Oscar Wilde",
  "Jack, you are at the muffins again!",
  "¡Jack, otra vez con los panecillos!",
  "The Importance of Being Earnest · Algernon, act 2",
  "https://www.gutenberg.org/files/844/844-h/844-h.htm",
  "A petty argument over food interrupts a serious crisis.",
  "Una pelea por comida interrumpe una crisis seria.",
  2,
  "Our group also argued over snacks before we had a plan.",
  "Nuestro grupo también discutió por la merienda antes de tener un plan."
 ],
 [
  11,
  "H.D. (Hilda Doolittle)",
  "Whirl up, sea— Whirl your pointed pines.",
  "Álzate en remolino, mar. Agita tus pinos puntiagudos.",
  "Oread · lines 1–2",
  "https://poets.org/poem/oread/print",
  "The poet blends a forest and the sea into one image.",
  "La poeta combina el bosque y el mar en una sola imagen.",
  1,
  "Those pines show how a metaphor can change the way we see waves.",
  "Esos pinos muestran cómo una metáfora puede cambiar nuestra forma de ver las olas."
 ],
 [
  0,
  "Barack Obama",
  "Don't feel discouraged or give up if you don't succeed at something — try it again, and learn from your mistakes.",
  "Si algo no te sale, no te desanimes ni te rindas. Inténtalo de nuevo y aprende de tus errores.",
  "Philadelphia back-to-school address · prepared text · 2010",
  "https://www.presidency.ucsb.edu/documents/press-release-president-barack-obamas-back-school-speech-philadelphia-pennsylvania",
  "A second attempt lets you use what went wrong.",
  "Otro intento te permite aprovechar lo que salió mal.",
  4,
  "Record your opening twice and change one thing the second time.",
  "Graba tu introducción dos veces y cambia algo la segunda vez."
 ],
 [
  1,
  "Franklin D. Roosevelt",
  "the only thing we have to fear is fear itself",
  "lo único que debemos temer es al miedo mismo",
  "First inaugural address · 1933",
  "https://www.archives.gov/education/lessons/fdr-inaugural",
  "During the Depression, Roosevelt warned that fear could stop action.",
  "Durante la Gran Depresión, Roosevelt advirtió que el miedo podía paralizarnos.",
  0,
  "How often does fear keep us from raising a hand?",
  "¿Cuántas veces el miedo nos impide levantar la mano?"
 ],
 [
  2,
  "Malala Yousafzai",
  "We need fathers like mine who stand up for their daughters’ rights.",
  "Necesitamos padres como el mío que defiendan los derechos de sus hijas.",
  "Malala Day speech · Abuja · 2023",
  "https://malala.org/news-and-voices/malala-yousafzai-malala-day-speech-at-un-house-nigeria",
  "Family members can defend girls’ opportunities.",
  "Las familias pueden defender las oportunidades de las niñas.",
  4,
  "Ask a girl in your family what goal you can help her reach.",
  "Pregúntale a una niña de tu familia qué meta puedes ayudarle a alcanzar."
 ],
 [
  3,
  "Frances Ellen Watkins Harper",
  "But as I was rising sixty, I had no time to wait.",
  "Pero como ya me acercaba a los sesenta, no tenía tiempo que perder.",
  "Learning to Read · stanza 9",
  "https://poets.org/poem/learning-read",
  "Chloe rejects the idea that she is too old to learn.",
  "Chloe rechaza la idea de que ya tenga demasiados años para aprender.",
  0,
  "Who gets to decide when it’s too late to learn a skill?",
  "¿Quién decide cuándo es demasiado tarde para aprender algo?"
 ],
 [
  4,
  "Lucille Clifton",
  "i had no model.",
  "no tenía un modelo a seguir.",
  "won’t you celebrate with me · opening lines",
  "https://www.poetryfoundation.org/poems/50974/wont-you-celebrate-with-me",
  "The poet had to imagine her own path.",
  "La poeta tuvo que imaginar su propio camino.",
  2,
  "That brings me to being the first in my family to apply to college.",
  "Eso me lleva a contar cómo fui la primera de mi familia en solicitar ingreso a la universidad."
 ],
 [
  5,
  "Percy Bysshe Shelley",
  "Nothing beside remains.",
  "Nada más queda.",
  "Ozymandias · 1818",
  "https://www.poetryfoundation.org/poems/46565/ozymandias",
  "A ruined statue exposes how little remains of a ruler’s power.",
  "Una estatua en ruinas muestra lo poco que queda del poder de un rey.",
  0,
  "What will people remember about us when our titles are gone?",
  "¿Qué recordarán de nosotros cuando ya no tengamos cargos?"
 ],
 [
  6,
  "William Blake",
  "I told my wrath, my wrath did end.",
  "Expresé mi enojo y mi enojo terminó.",
  "A Poison Tree · stanza 1",
  "https://www.poetryfoundation.org/poems/45952/a-poison-tree",
  "Sharing anger with a friend helps it fade.",
  "Hablar del enojo con un amigo ayuda a que se disipe.",
  2,
  "Let’s compare that conversation with what happens when anger stays hidden.",
  "Comparemos esa conversación con lo que pasa cuando se oculta el enojo."
 ],
 [
  7,
  "U.S. Constitutional Convention",
  "in Order to form a more perfect Union",
  "para formar una unión más perfecta",
  "U.S. Constitution · Preamble (1787)",
  "https://www.archives.gov/founding-docs/constitution-transcript",
  "The Constitution describes improving the union as a shared goal.",
  "La Constitución presenta la mejora de la unión como meta común.",
  2,
  "Who had a voice in that union at the time?",
  "¿Quiénes tenían voz en esa unión en aquel entonces?"
 ],
 [
  8,
  "Claude McKay",
  "Her eyes said: I shall last another day.",
  "Sus ojos decían que viviría un día más.",
  "My Mother · stanza with the cap",
  "https://poets.org/poem/my-mother-4/print",
  "The speaker reads a message in his mother’s eyes.",
  "El hablante interpreta la mirada de su madre.",
  1,
  "That look shows how a poem can give silence a voice.",
  "Esa mirada muestra cómo un poema puede darle voz al silencio."
 ],
 [
  9,
  "Henry Wadsworth Longfellow",
  "Art is long, and Time is fleeting,",
  "El arte requiere tiempo y el tiempo se escapa,",
  "A Psalm of Life · stanza 4",
  "https://poets.org/poem/psalm-life/print",
  "Learning a craft takes patience even as time slips away.",
  "Dominar un oficio exige paciencia aunque el tiempo pase rápido.",
  2,
  "That tension shapes how we train for a tournament in four weeks.",
  "Esa tensión guía nuestra preparación para un torneo dentro de cuatro semanas."
 ],
 [
  10,
  "Mark Twain",
  "he told the truth, mainly.",
  "dijo la verdad, en su mayor parte.",
  "Adventures of Huckleberry Finn · Huck, ch. 1",
  "https://www.gutenberg.org/files/76/76-h/76-h.htm",
  "Huck saves the doubt for the last word.",
  "Huck deja la duda para el final.",
  1,
  "That last word makes us question the whole story.",
  "Esa última palabra nos hace dudar de toda la historia."
 ],
 [
  11,
  "Sara Teasdale",
  "Music like a curve of gold,",
  "Música como una curva de oro,",
  "Barter · stanza 2",
  "https://poets.org/poem/barter",
  "A comparison gives sound a shape and color.",
  "Una comparación le da forma y color al sonido.",
  4,
  "Describe your favorite song using only colors and shapes.",
  "Describe tu canción favorita usando solo colores y formas."
 ],
 [
  0,
  "Michelle Obama",
  "Experiences like those can make you stronger and more determined.",
  "Experiencias así pueden darte más fuerza y determinación.",
  "The Power of Education · 2013",
  "https://obamawhitehouse.archives.gov/photos-and-video/video/2013/11/12/first-lady-michelle-obama-speaks-power-education/index__q_page%3D398.html",
  "Obama sees skills in hardships students have overcome.",
  "Obama reconoce las habilidades que los estudiantes desarrollan al superar dificultades.",
  1,
  "Think of the planning it takes to balance a job and school.",
  "Piensa en la organización que exige combinar trabajo y estudios."
 ],
 [
  1,
  "Barack Obama",
  "you have to let your failures teach you",
  "tienes que dejar que tus fracasos te enseñen",
  "National address to schoolchildren · 2009",
  "https://obamawhitehouse.archives.gov/the-press-office/remarks-president-a-national-address-americas-schoolchildren",
  "A mistake can guide your next decision.",
  "Un error puede guiar tu próxima decisión.",
  4,
  "Pick one piece of feedback and try it in your next round.",
  "Elige una sugerencia y ponla en práctica en la próxima ronda."
 ],
 [
  2,
  "Emma Lazarus",
  "Give me your tired, your poor, Your huddled masses yearning to breathe free",
  "Dame a tu gente cansada y pobre, a tus multitudes apiñadas que anhelan respirar en libertad",
  "The New Colossus · lines 10–11",
  "https://poets.org/poem/new-colossus",
  "The statue speaks as a host welcoming immigrants.",
  "La estatua habla como una anfitriona que recibe a inmigrantes.",
  4,
  "Let’s put that welcome into practice by translating our school tour.",
  "Hagamos realidad esa bienvenida traduciendo nuestra visita guiada por la escuela."
 ],
 [
  3,
  "U.S. Congress",
  "to promote the liberal and practical education of the industrial classes",
  "promover la formación general y práctica de las clases trabajadoras",
  "Morrill Act · § 4 · 1862",
  "https://www.archives.gov/milestone-documents/morrill-act",
  "Congress linked college study with practical training for workers.",
  "El Congreso vinculó la universidad con la formación práctica para la clase trabajadora.",
  1,
  "That goal helps explain why some universities teach agriculture.",
  "Esa meta ayuda a explicar por qué algunas universidades enseñan agricultura."
 ],
 [
  4,
  "Maya Angelou",
  "Phenomenal woman, That’s me.",
  "Mujer fenomenal, esa soy yo.",
  "Phenomenal Woman · refrain",
  "https://www.poetryfoundation.org/poems/48985/phenomenal-woman",
  "The speaker defines her own beauty.",
  "La hablante define su propia belleza.",
  3,
  "We get to decide what makes us beautiful.",
  "Nos toca decidir en qué consiste nuestra belleza."
 ],
 [
  5,
  "Barack Obama",
  "Yet, every so often, the oath is taken amidst gathering clouds and raging storms.",
  "Sin embargo, a veces se presta juramento entre nubes que se acumulan y tormentas furiosas.",
  "First Inaugural Address · 2009",
  "https://obamawhitehouse.archives.gov/the-press-office/president-barack-obamas-inaugural-address",
  "The storm stands for a crisis facing a new leader.",
  "La tormenta representa una crisis que afronta un nuevo líder.",
  1,
  "That weather image sets the tone for a speech during an economic crisis.",
  "Esa imagen marca el tono de un discurso en plena crisis económica."
 ],
 [
  6,
  "Anne Bradstreet",
  "If ever two were one, then surely we.",
  "Si alguna vez dos fueron uno, sin duda fuimos nosotros.",
  "To My Dear and Loving Husband · line 1",
  "https://www.poetryfoundation.org/poems/43706/to-my-dear-and-loving-husband",
  "The poet describes closeness through an image of unity.",
  "La poeta describe la cercanía con una imagen de unidad.",
  3,
  "That kind of bond grows through small acts of care.",
  "Ese tipo de vínculo crece con pequeños gestos de cariño."
 ],
 [
  7,
  "Carl Sandburg",
  "City of the Big Shoulders:",
  "Ciudad de los grandes hombros,",
  "Chicago · opening lines",
  "https://www.poetryfoundation.org/poetrymagazine/poems/12840/chicago",
  "Sandburg gives a working city the body of a laborer.",
  "Sandburg le da a una ciudad trabajadora el cuerpo de un obrero.",
  1,
  "Those shoulders remind us whose labor built the city.",
  "Esos hombros nos recuerdan quiénes construyeron la ciudad con su trabajo."
 ],
 [
  8,
  "Jules Verne",
  "He was not listening, but was cogitating a project.",
  "No escuchaba porque estaba pensando en un plan.",
  "Around the World in Eighty Days · Fix and Passepartout",
  "https://www.gutenberg.org/files/103/103-h/103-h.htm",
  "Fix is so focused on his own plan that he misses what someone says.",
  "Fix está tan concentrado en su plan que no oye lo que le dicen.",
  4,
  "Before planning your reply, listen for the other person’s main concern.",
  "Antes de preparar tu respuesta, escucha qué le preocupa más a la otra persona."
 ],
 [
  9,
  "Robert Herrick",
  "Gather ye rosebuds while ye may,",
  "Recojan los capullos de rosa mientras puedan,",
  "To the Virgins, to Make Much of Time · line 1",
  "https://poets.org/poem/virgins-make-much-time/print",
  "Rosebuds stand for opportunities that fade.",
  "Los capullos representan oportunidades que se desvanecen.",
  4,
  "Sign up for auditions while the list is open.",
  "Inscríbete en las audiciones mientras la lista siga abierta."
 ],
 [
  10,
  "H. G. Wells",
  "too clever to be believed",
  "demasiado listo para que le creyeran",
  "The Time Machine · the narrator on the Time Traveller",
  "https://www.gutenberg.org/files/35/35-h/35-h.htm",
  "The inventor’s cleverness makes friends suspect a trick.",
  "El ingenio del inventor hace que sus amigos sospechen un truco.",
  2,
  "That brings me to the problem of making a brilliant idea sound believable.",
  "Eso me lleva al reto de hacer creíble una idea brillante."
 ],
 [
  11,
  "Christina Rossetti",
  "Who has seen the wind?",
  "¿Quién ha visto el viento?",
  "Who Has Seen the Wind? · opening line",
  "https://poets.org/poem/who-has-seen-wind",
  "Rossetti asks how to picture something invisible.",
  "Rossetti pregunta cómo representar algo invisible.",
  0,
  "How would you draw the sound of our school bell?",
  "¿Cómo dibujarías el sonido del timbre de nuestra escuela?"
 ],
 [
  0,
  "Henry David Thoreau",
  "But man’s capacities have never been measured",
  "Pero nunca se han medido las capacidades humanas",
  "Walden · Economy · 1854",
  "https://www.gutenberg.org/files/205/205-h/205-h.htm",
  "Thoreau questions what we really know about human limits.",
  "Thoreau cuestiona lo que sabemos de los límites humanos.",
  0,
  "Can one test tell us everything a student might achieve?",
  "¿Puede un examen decirnos todo lo que podría lograr un estudiante?"
 ],
 [
  1,
  "Paul Laurence Dunbar",
  "We wear the mask that grins and lies",
  "Llevamos la máscara que sonríe y miente",
  "We Wear the Mask · opening line",
  "https://poets.org/poem/we-wear-mask/print",
  "A cheerful face can hide real pain.",
  "Una cara alegre puede ocultar un dolor real.",
  2,
  "That hidden struggle brings us to the courage it takes to ask for help.",
  "Esa lucha oculta nos lleva al valor que hace falta para pedir ayuda."
 ],
 [
  2,
  "Langston Hughes",
  "The old \"Be patient\" They told us before.",
  "El mismo «Ten paciencia» que ya nos dijeron antes.",
  "Harlem · opening stanza · Here on the edge of hell",
  "https://poets.org/poem/harlem",
  "A community remembers being told to wait for fairness.",
  "Una comunidad recuerda que le pidieron esperar para recibir un trato justo.",
  0,
  "Who pays the price when we keep postponing change?",
  "¿Quién paga el precio cuando seguimos aplazando el cambio?"
 ],
 [
  3,
  "Benjamin Franklin",
  "From a child I was fond of reading, and all the little money that came into my hands was ever laid out in books.",
  "Desde niño me gustaba leer y el poco dinero que llegaba a mis manos siempre lo gastaba en libros.",
  "Autobiography · Part I",
  "https://www.gutenberg.org/files/148/148-h/148-h.htm",
  "Franklin made books a priority even with little money.",
  "Franklin dio prioridad a los libros aun con poco dinero.",
  4,
  "Choose a book about something you love and borrow it this week.",
  "Elige un libro sobre algo que te apasione y pídelo prestado esta semana."
 ],
 [
  4,
  "Derek Walcott",
  "Feast on your life.",
  "Disfruta del banquete de tu vida.",
  "Love After Love · final line",
  "https://poets.org/poem/love-after-love",
  "The poet invites us to savor our own experiences.",
  "El poeta nos invita a saborear nuestras experiencias.",
  4,
  "Write down one memory you want to keep.",
  "Anota un recuerdo que quieras conservar."
 ],
 [
  5,
  "Abraham Lincoln",
  "let us strive on to finish the work we are in",
  "sigamos esforzándonos por terminar la labor que hemos emprendido",
  "Second Inaugural Address · 1865",
  "https://www.archives.gov/files/historical-docs/doc-content/images/lincoln-2nd-inaugural.pdf",
  "Lincoln calls for perseverance near the end of the Civil War.",
  "Lincoln llama a perseverar cuando se acerca el fin de la Guerra Civil estadounidense.",
  2,
  "Our own project also needs people willing to see it through.",
  "Nuestro proyecto también necesita personas dispuestas a llegar hasta el final."
 ],
 [
  6,
  "United Nations",
  "to practice tolerance and live together in peace with one another as good neighbours",
  "a practicar la tolerancia y a convivir en paz como buenos vecinos",
  "UN Charter · Preamble (1945)",
  "https://www.un.org/en/about-us/un-charter/preamble",
  "The charter connects peace to everyday relationships.",
  "La Carta relaciona la paz con nuestras relaciones cotidianas.",
  4,
  "Invite a neighbor you hardly know to our next community dinner.",
  "Invita a un vecino que apenas conozcas a nuestra próxima cena comunitaria."
 ],
 [
  7,
  "Langston Hughes",
  "What happens to a dream deferred?",
  "¿Qué pasa con un sueño aplazado?",
  "Harlem · opening question",
  "https://www.poetryfoundation.org/poems/46548/harlem",
  "Hughes asks what waiting for change costs people.",
  "Hughes pregunta cuánto le cuesta a la gente esperar un cambio.",
  0,
  "How long have students been waiting for a safe route to school?",
  "¿Cuánto llevan esperando los estudiantes una ruta segura a la escuela?"
 ],
 [
  8,
  "Arthur Conan Doyle",
  "It is a capital mistake to theorise before one has data.",
  "Es un grave error formular teorías antes de tener datos.",
  "A Scandal in Bohemia · Holmes to Watson",
  "https://www.gutenberg.org/files/1661/1661-h/1661-h.htm",
  "Holmes warns against deciding first and looking for proof later.",
  "Holmes advierte del peligro de decidir primero y buscar pruebas después.",
  2,
  "Before blaming phones, let’s examine our survey results.",
  "Antes de culpar a los teléfonos, examinemos los resultados de la encuesta."
 ],
 [
  9,
  "Charles Dickens",
  "I will live in the Past, the Present, and the Future!",
  "¡Viviré en el pasado, el presente y el futuro!",
  "A Christmas Carol · Scrooge, stave 5",
  "https://www.gutenberg.org/files/46/46-h/46-h.htm",
  "Scrooge promises to let his memories and hopes guide today’s actions.",
  "Scrooge promete dejar que sus recuerdos y esperanzas guíen sus actos de hoy.",
  3,
  "We can honor last year’s lessons in the choices we make today.",
  "Podemos honrar lo aprendido el año pasado con nuestras decisiones de hoy."
 ],
 [
  10,
  "Oscar Wilde",
  "The only way to get rid of a temptation is to yield to it.",
  "La única forma de librarse de una tentación es ceder ante ella.",
  "The Picture of Dorian Gray · Lord Henry, ch. 2",
  "https://www.gutenberg.org/files/174/174-h/174-h.htm",
  "Lord Henry makes giving in sound like self-control.",
  "Lord Henry hace que ceder parezca un acto de autocontrol.",
  0,
  "That’s how I justified watching one more episode at midnight.",
  "Así justifiqué ver otro episodio a medianoche."
 ],
 [
  11,
  "Phillis Wheatley",
  "Imagination! who can sing thy force?",
  "¡Imaginación! ¿Quién puede cantar tu fuerza?",
  "On Imagination · stanza 4",
  "https://poets.org/poem/imagination",
  "Wheatley addresses imagination as if it could listen.",
  "Wheatley se dirige a la imaginación como si pudiera escucharla.",
  1,
  "That direct address turns an idea into a character.",
  "Ese diálogo directo convierte una idea en un personaje."
 ],
 [
  0,
  "Ralph Waldo Emerson",
  "Trust thyself",
  "Confía en ti",
  "Self-Reliance · 1841",
  "https://www.gutenberg.org/cache/epub/12025/pg12025.html",
  "Emerson encourages independent judgment.",
  "Emerson nos anima a pensar por cuenta propia.",
  2,
  "Now let’s look at choosing a goal when your friends disagree.",
  "Veamos cómo elegir una meta cuando tus amistades no están de acuerdo."
 ],
 [
  1,
  "Paul Laurence Dunbar",
  "I know why the caged bird sings!",
  "¡Sé por qué canta el pájaro enjaulado!",
  "Sympathy · final line",
  "https://poets.org/poem/sympathy/print",
  "The song expresses a longing for freedom.",
  "El canto expresa un anhelo de libertad.",
  1,
  "This image shows how a song can carry a plea for change.",
  "Esta imagen muestra cómo una canción puede expresar una petición de cambio."
 ],
 [
  2,
  "U.S. Constitution",
  "the right of the people peaceably to assemble, and to petition the Government for a redress of grievances.",
  "el derecho del pueblo a reunirse pacíficamente y a pedir al gobierno que repare los agravios.",
  "First Amendment · 1791",
  "https://www.archives.gov/founding-docs/bill-of-rights-transcript",
  "People can gather peacefully and ask government to address wrongs.",
  "El pueblo puede reunirse en paz y pedir al gobierno que corrija injusticias.",
  3,
  "Our petition gives neighbors a way to speak together.",
  "Nuestra petición permite que el vecindario se exprese en conjunto."
 ],
 [
  3,
  "United Nations General Assembly",
  "Everyone has the right to education.",
  "Toda persona tiene derecho a la educación.",
  "Universal Declaration of Human Rights · art. 26 · 1948",
  "https://www.un.org/en/about-us/universal-declaration-of-human-rights",
  "Education belongs to everyone.",
  "La educación es un derecho de todas las personas.",
  3,
  "A right means little if students cannot get through the school doors.",
  "Un derecho vale poco si el alumnado no puede entrar en la escuela."
 ],
 [
  4,
  "Malala Yousafzai",
  "I am very proud to be the first Pashtun, the first Pakistani, and the youngest person to receive this award.",
  "me enorgullece mucho ser la primera persona pastún, la primera de Pakistán y la más joven en recibir este premio.",
  "Nobel Lecture · 2014",
  "https://www.nobelprize.org/uploads/2018/06/yousafzai-lecture_en-1.pdf",
  "Malala celebrates several parts of her identity at once.",
  "Malala celebra varias partes de su identidad a la vez.",
  1,
  "Listen to how she names her community before her age.",
  "Fíjense en cómo menciona a su comunidad antes que su edad."
 ],
 [
  5,
  "George H. W. Bush",
  "There is but one just use of power, and it is to serve people.",
  "Solo hay un uso justo del poder, y es servir a la gente.",
  "Inaugural Address · 1989",
  "https://avalon.law.yale.edu/20th_century/bush.asp",
  "Bush measures power by the service it makes possible.",
  "Bush mide el poder por el servicio que permite prestar.",
  3,
  "Ask who benefited from our decisions this year.",
  "Pregunten a quién beneficiaron nuestras decisiones este año."
 ],
 [
  6,
  "Abraham Lincoln",
  "With malice toward none; with charity for all;",
  "Sin rencor hacia nadie, con bondad hacia todos,",
  "Second Inaugural Address · 1865",
  "https://www.archives.gov/files/historical-docs/doc-content/images/lincoln-2nd-inaugural.pdf",
  "Lincoln urges compassion after years of war.",
  "Lincoln pide compasión tras años de guerra.",
  3,
  "Even after a bitter disagreement, we can choose how we treat each other.",
  "Incluso después de una discusión amarga, podemos elegir cómo tratarnos."
 ],
 [
  7,
  "Maya Angelou",
  "for the caged bird sings of freedom.",
  "pues el pájaro enjaulado canta a la libertad.",
  "Caged Bird · refrain",
  "https://www.poetryfoundation.org/poems/48989/caged-bird",
  "The bird gives voice to a longing for freedom.",
  "El pájaro expresa un anhelo de libertad.",
  3,
  "Even when movement is restricted, a voice can travel.",
  "Aunque se limite el movimiento, una voz puede viajar."
 ],
 [
  8,
  "Lewis Carroll",
  "Then you should say what you mean,",
  "Entonces deberías decir lo que quieres decir,",
  "Alice’s Adventures in Wonderland · March Hare, ch. 7",
  "https://www.gutenberg.org/files/11/11-h/11-h.htm",
  "The March Hare challenges Alice to express her exact thought.",
  "La Liebre de Marzo reta a Alicia a expresar su idea con precisión.",
  4,
  "Replace “things should change” with one specific request.",
  "Cambia «las cosas deben cambiar» por una petición concreta."
 ],
 [
  9,
  "Henry David Thoreau",
  "Time is but the stream I go a-fishing in.",
  "El tiempo es el arroyo donde voy a pescar.",
  "Walden · Where I Lived, and What I Lived For",
  "https://www.gutenberg.org/files/205/205-h/205-h.htm",
  "Thoreau imagines time flowing past as he pauses to observe.",
  "Thoreau imagina que el tiempo fluye mientras él se detiene a observar.",
  0,
  "When did you last spend an hour with nothing scheduled?",
  "¿Cuándo fue la última vez que pasaste una hora sin planes?"
 ],
 [
  10,
  "Jane Austen",
  "I dearly love a laugh.",
  "Me encanta reír.",
  "Pride and Prejudice · Elizabeth, ch. 11",
  "https://www.gutenberg.org/files/1342/1342-h/1342-h.htm",
  "Elizabeth admits how much she enjoys a good joke.",
  "Elizabeth admite cuánto disfruta de un buen chiste.",
  3,
  "I hope we leave today with one more reason to laugh together.",
  "Espero que hoy salgamos con una razón más para reír juntos."
 ],
 [
  11,
  "Mary Shelley",
  "I will pioneer a new way, explore unknown powers, and unfold to the world the deepest mysteries of creation.",
  "Abriré un nuevo camino, exploraré poderes desconocidos y revelaré al mundo los misterios más profundos de la creación.",
  "Frankenstein · Victor, ch. 3",
  "https://www.gutenberg.org/files/84/84-h/84-h.htm",
  "Victor’s ambition raises questions about responsibility.",
  "La ambición de Víctor plantea preguntas sobre la responsabilidad.",
  2,
  "Before we build our prototype, who could be affected by it?",
  "Antes de construir el prototipo, pensemos en quién podría verse afectado."
 ]
];
const related={
 "Langston Hughes": {
  "person": "Langston Hughes",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-28.webp",
   "credit": "Carl Van Vechten",
   "license": "No known copyright restrictions",
   "page": "https://commons.wikimedia.org/wiki/File:Langston_Hughes_by_Carl_Van_Vechten_Trim.jpg",
   "licenseUrl": "",
   "resized": true
  }
 },
 "Steve Jobs": {
  "tape": [
   "jobs",
   "Stanford commencement address",
   "Discurso de graduación en Stanford"
  ]
 },
 "Barack Obama": {
  "person": "Barack Obama",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-16.webp",
   "credit": "Official White House Photo by Pete Souza",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:President_Barack_Obama.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "tape": [
   "obama-2004",
   "2004 Democratic convention keynote",
   "Discurso principal de la Convención Demócrata de 2004"
  ]
 },
 "Maya Angelou": {
  "person": "Maya Angelou",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-30.webp",
   "credit": "Clinton Library",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Angelou_at_Clinton_inauguration_(cropped_2).jpg",
   "licenseUrl": "",
   "resized": true
  }
 },
 "Franklin D. Roosevelt": {
  "tape": [
   "infamy",
   "“A Date Which Will Live in Infamy”",
   "“Una fecha que vivirá en la infamia”"
  ]
 },
 "Malala Yousafzai": {
  "tape": [
   "malala-un",
   "Speech to the UN Youth Assembly",
   "Discurso ante la Asamblea Juvenil de la ONU"
  ]
 },
 "Martin Luther King Jr.": {
  "person": "Martin Luther King Jr.",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-3.webp",
   "credit": "Yoichi Okamoto (1915–1985)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Martin_Luther_King,_Jr._and_Lyndon_Johnson_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "tape": [
   "mountaintop",
   "“I’ve Been to the Mountaintop”",
   "“He estado en la cima de la montaña”"
  ]
 },
 "Frederick Douglass": {
  "person": "Frederick Douglass",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-0.webp",
   "credit": "George Kendall Warren (1834–1884)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Frederick_Douglass_(circa_1879)_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "tape": [
   "douglass",
   "“What to the Slave Is the Fourth of July?”",
   "“¿Qué es para el esclavo el 4 de julio?”"
  ]
 },
 "John F. Kennedy": {
  "tape": [
   "moon",
   "“We Choose to Go to the Moon”",
   "“Elegimos ir a la Luna”"
  ]
 },
 "Abraham Lincoln": {
  "tape": [
   "gettysburg",
   "The Gettysburg Address",
   "El Discurso de Gettysburg"
  ]
 },
 "Phillis Wheatley": {
  "person": "Phillis Wheatley",
  "group": "black",
  "pic": {
   "src": "media/heritage/b-34.webp",
   "credit": "Attributed to Scipio Moorhead",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Phillis_Wheatley_frontispiece.jpg",
   "licenseUrl": "",
   "resized": true,
   "historic": true
  }
 }
};
const topics=[
['Success & Motivation','Éxito y motivación','🎯'],['Courage & Resilience','Valor y resiliencia','⛰️'],['Justice & Equality','Justicia e igualdad','⚖️'],['Education & Knowledge','Educación y conocimiento','📚'],['Identity & Self-Discovery','Identidad y autoconocimiento','🪞'],['Leadership & Service','Liderazgo y servicio','🧭'],['Kindness & Humanity','Bondad y humanidad','🤝'],['Change & Society','Cambio y sociedad','🌎'],['Communication','Comunicación','💬'],['Time & Opportunity','Tiempo y oportunidades','⌛'],['Humor & Wit','Humor e ingenio','🎭'],['Creativity & Innovation','Creatividad e innovación','💡']];
const purposes=[['Attention-getter','Para captar la atención'],['Supporting evidence','Evidencia de apoyo'],['Transition','Transición'],['Memorable conclusion','Conclusión memorable'],['Call to action','Llamado a la acción']];
const css=document.createElement('style');
css.textContent=`
#qv{--ink:#202139;--muted:#53566f;--paper:#fff;--line:#dddfea;--accent:#5736bd;--soft:#f2efff;color:var(--ink);padding:12px 0 64px;line-height:1.52;font-size:16px;overflow-wrap:anywhere}
[data-theme=dark] #qv{--ink:#f6f4ff;--paper:#221f32;--muted:#c7c4dd;--line:#4f4a62;--accent:#c8b9ff;--soft:#383051;color-scheme:dark}
#qv *{box-sizing:border-box}
#qv .qh{background:linear-gradient(108deg,#103539,#15595c);color:white;border-radius:24px;display:flex;align-items:center;justify-content:space-between;padding:clamp(20px,4vw,42px);gap:15px}
#qv .qh small{color:#ffe1a5;font-weight:800;letter-spacing:.14em}
#qv .qh h1{color:white;margin:7px 0;font-size:clamp(34px,4vw,54px);line-height:1.12;letter-spacing:-.04em}
#qv .qh svg{width:31%;max-width:300px;flex:none}
#qv button,#qv select,#qv input{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:12px;padding:10px 14px;font:inherit;min-height:44px;min-width:0;max-width:100%}
#qv button,#qv summary{cursor:pointer;font-weight:650}
#qv button:hover,#qv summary:hover{border-color:var(--accent);text-decoration:underline}
#qv :focus-visible{outline:3px solid #af7dff;outline-offset:3px}
#qv button[aria-pressed=true],#qv .more{background:#5939bc;color:white;border-color:#5939bc}
#qv .qt,#qv .ql{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
#qv .qt button{display:flex;align-items:center;text-align:left;font-size:15px;line-height:1.25;gap:10px;padding:10px}
#qv .qt span{font-size:21px;background:var(--swatch);border-radius:11px;width:39px;height:39px;display:grid;place-items:center;flex:none}
#qv .qb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:18px 0}
#qv .qb input{flex:2 1 240px}
#qv .qb select{flex:1 1 185px}
#qv .ql{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
#qv article,#qv .guide{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:20px;color:var(--ink)}
#qv .guide{margin:16px 0;background:var(--soft);padding:14px 19px}
#qv summary,#qv a{color:var(--accent)}
#qv article{border-top:5px solid var(--bar);display:flex;flex-direction:column;gap:14px}
#qv .by{display:flex;align-items:center;gap:10px;line-height:1.35}
#qv .by img,#qv .mon{width:46px;height:46px;border-radius:50%;object-fit:cover;flex:none;display:grid;place-items:center;background:var(--swatch);color:#17333d;font-weight:bold}
#qv small,#qv .meta{font-size:14px;color:var(--muted)}
#qv .phrase{font:600 23px/1.34 Georgia,serif;letter-spacing:-.015em}
#qv .actions{display:flex;gap:8px;flex-wrap:wrap}
#qv .actions button{flex:1;font-size:15px;padding:8px}
#qv p{margin:10px 0;color:inherit}
#qv .more{display:block;margin:22px auto}
#qv .notice{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#153d3e;color:white;padding:12px 18px;border-radius:12px;z-index:9999}
#qv .notice:empty{display:none}
@media(max-width:1000px){#qv .qt{grid-template-columns:repeat(3,minmax(0,1fr))}#qv .ql{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){#qv .qt{grid-template-columns:repeat(2,minmax(0,1fr))}#qv .ql{grid-template-columns:1fr}#qv .qh svg{display:none}#qv .qt button{font-size:14px;gap:6px;padding:8px}#qv .qt span{width:29px;height:32px;font-size:17px}}
`;
document.head.append(css);
const palette=[['#ffedd3','#dd8b31'],['#daf4ec','#288878'],['#eae4ff','#8062d6'],['#deedff','#4586c2'],['#ffe4e5','#c86273'],['#f9efbf','#ac8932']];
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’.,]/g,'');
const key='quoteVault121:favorites';
let saved=new Set(),timer,topic=-1,only=false,term='',purpose=-1,limit=12;
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function add(p,tag,txt='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=txt;p.append(n);return n;
}
function button(p,txt,click,cls){const b=add(p,'button',txt,cls);b.type='button';b.onclick=click;return b}
function tint(n,i){const [bg,bar]=palette[i%6];n.style.setProperty('--swatch',bg);n.style.setProperty('--bar',bar)}
const language=()=>document.documentElement.lang.startsWith('es')?1:0;
function mount(){
 const root=document.getElementById('qv');if(!root)return;
 const l=language(),t=(a,b)=>l?b:a;
 root.lang=l?'es':'en';root.replaceChildren();
 const hero=add(root,'div','','qh'),intro=add(hero,'div');
 add(intro,'small',t('120 QUOTES  /  12 TOPICS','120 CITAS  /  12 TEMAS'));
 add(intro,'h1',t('Quote Vault','Banco de citas'));
 add(intro,'div',t('Find a line that fits your speech. Then make the connection in your own words.','Elige una cita para tu discurso. Luego explica la conexión con tus propias palabras.'));
 hero.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 300 160"><circle cx="160" cy="80" r="78" fill="#30817a"/><g transform="rotate(10 180 80)"><rect x="115" y="17" width="149" height="109" rx="13" fill="#f6ad68"/></g><g transform="rotate(-9 130 80)"><path fill="#ffedcf" d="M62 24h148q15 0 15 15v73q0 15-15 15h-84l-38 22v-22H62q-15 0-15-15V39q0-15 15-15"/><path fill="#214b50" d="M87 90q0-40 30-45v12q-13 4-13 17h14v29H87zm48 0q0-40 30-45v12q-13 4-13 17h14v29h-31z"/></g><path fill="#ffdd87" d="M36 4l5 14 14 5-14 5-5 14-5-14-14-5 14-5zm226 98 6 17 17 6-17 6-6 17-6-17-17-6 17-6z"/></svg>');
 const guide=add(root,'details','','guide');
 add(guide,'summary',t('How to use a quote in a speech','Cómo usar una cita en tu discurso'));
 const ol=add(guide,'ol');
 for(const pair of [
 ['Open the source. Who was speaking or writing, when, and to whom? Check the surrounding lines.','Abre la fuente. ¿Quién habló o escribió, cuándo y para quién? Lee las líneas cercanas.'],
 ['Introduce it aloud. “In ___, ___ wrote …” Name the work and author. For dialogue, name the character too.','Preséntala en voz alta. «En ___, ___ escribió…». Nombra la obra y el autor. Si es diálogo, identifica al personaje.'],
 ['Quote exactly. Say when you use a translation. Spanish versions here are study translations.','Cita con precisión. Aclara si usas una traducción. Las versiones en español son traducciones de estudio.'],
 ['Explain what it means. Connect it to a specific example from your topic. Back factual claims with research.','Explica qué significa. Conéctala con un ejemplo concreto de tu tema. Usa investigaciones para respaldar los datos.']
 ])add(ol,'li',pair[l]);
 const tiles=add(root,'div','','qt');
 const buttons=topics.map((a,i)=>{
 const b=button(tiles,'',()=>{topic=topic===i?-1:i;refresh()});tint(b,i);add(b,'span',a[2]).setAttribute('aria-hidden','true');b.append(a[l]);return b});
 const bar=add(root,'div','','qb'),input=add(bar,'input');
 input.type='search';input.placeholder=t('Search words, names or sources','Busca palabras, nombres o fuentes');input.setAttribute('aria-label',input.placeholder);input.value=term;
 input.oninput=()=>{term=input.value;refresh()};
 const use=add(bar,'select');use.setAttribute('aria-label',t('Speech purpose','Uso en el discurso'));
 add(use,'option',t('All purposes','Todos los usos'));purposes.forEach(p=>add(use,'option',p[l]));use.selectedIndex=purpose+1;use.onchange=()=>{purpose=use.selectedIndex-1;refresh()};
 const fav=button(bar,'',()=>{only=!only;refresh()});
 button(bar,t('Reset','Restablecer'),()=>{topic=purpose=-1;term=input.value='';use.selectedIndex=0;only=false;refresh()});
 const count=add(root,'div','','qb');count.setAttribute('role','status');
 const list=add(root,'div','','ql'),more=button(root,t('Show more','Ver más'),()=>{let start=limit;limit+=12;draw();list.children[start]?.focus()},'more');
 const note=add(root,'div','','notice');note.setAttribute('role','status');
 function notify(msg){note.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>note.textContent='',3500)}
 function refresh(){limit=12;draw()}
 function badge(){fav.textContent=t('★ Saved','★ Guardadas')+' ('+saved.size+')';fav.setAttribute('aria-pressed',only)}
 function draw(){
 badge();buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===topic));
 const words=norm(term).trim().split(/\s+/);
 const matches=rows.filter(r=>(topic<0||topic===r[0])&&(purpose<0||purpose===r[8])&&(!only||saved.has(r[2]))&&words.every(w=>norm([...r.slice(1,5),r[6],r[7],...topics[r[0]]].join(' ')).includes(w)));
 count.textContent=matches.length? t('Showing ','Mostrando ')+Math.min(matches.length,limit)+t(' of ',' de ')+matches.length+(topic<0?'':' · '+topics[topic][l]):t('No matches. Try another search or reset your filters.','Sin resultados. Cambia la búsqueda o restablece los filtros.');
 list.replaceChildren();more.hidden=matches.length<=limit;more.style.display=more.hidden?'none':'block';
 for(const r of matches.slice(0,limit)){
 const [i,name,en,es,source,url,meaning,significado,u,bridge,puente]=r;
 const a=add(list,'article');a.tabIndex=-1;tint(a,i);
 add(a,'small',topics[i][2]+' '+topics[i][l]+' · '+purposes[u][l]);
 const phrase=add(a,'div','“'+en+'”','phrase');phrase.lang='en';
 if(l)add(a,'div','Traducción de estudio · «'+es+'»');
 const by=add(a,'div','','by'),rel=related[name]||{};
 const initials=()=>{let parts=name.split(' ');return add(by,'span',parts[0][0]+(parts.length>1?parts.at(-1)[0]:''),'mon')};
 const mon=initials();mon.setAttribute('aria-hidden','true');
 if(rel.pic){const img=add(by,'img');img.alt='';img.loading='lazy';img.onload=()=>mon.remove();img.onerror=()=>img.remove();img.src=rel.pic.src}
 const bio=add(by,'div');add(bio,'strong',name);add(bio,'div',source,'meta');
 const d=add(a,'details');add(d,'summary',t('Meaning & example','Significado y ejemplo'));
 if(!l){const p=add(d,'p','Traducción de estudio · «'+es+'»');p.lang='es'}
 add(d,'p',l?significado:meaning);add(d,'strong',t('Try a transition','Prueba esta transición'));add(d,'p',l?puente:bridge);
 function link(label,href){const b=add(add(d,'p'),'a',label+' ↗');b.href=href;b.target='_blank';b.rel='noopener noreferrer'}
 link(t('Read the source','Leer la fuente'),url);
 const q=new URLSearchParams(location.search);q.set('lang',root.lang);
 if(rel.tape)link('SpeechTube · '+rel.tape[l+1],'speechtube.html?'+q+'#'+rel.tape[0]);
 if(rel.group){q.set('person',rel.person);link(t('Heritage Speeches','Discursos de herencia'),'heritage.html?'+q+'#'+rel.group)}
 if(rel.pic){const p=rel.pic;add(d,'small',[p.credit,p.license].filter(Boolean).join(' · '));if(p.page)link(t('Portrait credit','Crédito del retrato'),p.page);if(p.licenseUrl)link(t('License','Licencia'),p.licenseUrl)}
 const actions=add(a,'div','','actions');
 const save=button(actions,'',()=>{
 if(saved.has(en))saved.delete(en);else saved.add(en);
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{notify(t('Saved only until reload.','Se guarda solo hasta recargar.'))}
 paint();badge();if(only){draw();fav.focus({preventScroll:true})}
 });
 function paint(){save.textContent=saved.has(en)?t('★ Saved','★ Guardada'):t('☆ Save','☆ Guardar');save.setAttribute('aria-pressed',saved.has(en))}
 paint();
 button(actions,t('Copy quote','Copiar cita'),async()=>{
 const txt='“'+en+'” — '+name+', '+source+(l?'\nTraducción de estudio · «'+es+'»':'')+'\n'+url;
 try{await navigator.clipboard.writeText(txt);notify(t('Quote and source copied','Cita y fuente copiadas'))}catch{const f=a.querySelector('textarea')||add(a,'textarea');f.readOnly=true;f.value=txt;f.style.width='100%';f.setAttribute('aria-label',t('Copy manually','Copia manualmente'));f.select()}
 });
 }
 }
 draw();
}
new MutationObserver(()=>{const root=document.getElementById('qv');if(root&&root.lang!==(language()?'es':'en'))mount()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.SL2.addRoute('quotes',{view:()=>'<div id="sl2-main" class="wrap sl2 app-view" data-notr><div id="qv"></div></div>',after:mount});
})();
