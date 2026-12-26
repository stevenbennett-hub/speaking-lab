// Preview lesson flow. Store only on this browser, inside the preview namespace.
(function(w){
"use strict";
if(!w.SLBuild?.preview)return;
const catalog={
  "u1-transactional-communication": {
    "num": "1.4",
    "qs": [
      [
        [
          "A listener asks for clarification while a partner explains an assignment. In the transactional model, what is the listener’s clarifying question?",
          "Una persona pide una aclaración mientras su compañero explica una tarea. En el modelo transaccional, ¿qué es la pregunta aclaratoria de quien escucha?"
        ],
        [
          [
            "Part of the channel for the message",
            "Feedback that also sends a new message",
            "Noise that gets in the way of the message"
          ],
          [
            "Parte del canal que lleva el mensaje",
            "Retroalimentación que envía un mensaje nuevo",
            "Ruido que se interpone en el camino del mensaje"
          ]
        ],
        1,
        [
          "Yes. The question helps the partner adjust the explanation.",
          "Sí. La pregunta ayuda al compañero a ajustar la explicación."
        ]
      ],
      [
        [
          "A prerecorded announcement plays in every classroom. Which model describes it best?",
          "Un anuncio pregrabado se escucha en todos los salones. ¿Qué modelo lo describe mejor?"
        ],
        [
          [
            "Linear: the message travels one way, and no feedback reaches the announcer.",
            "Transactional: the announcer and the students send and receive at the same time.",
            "Neither: a recording isn't really communication."
          ],
          [
            "Lineal: el mensaje viaja en una dirección y ninguna retroalimentación llega a quien lo grabó.",
            "Transaccional: quien anuncia y los estudiantes envían y reciben al mismo tiempo.",
            "Ninguno: una grabación no es realmente comunicación."
          ]
        ],
        0,
        [
          "Yes. The recording can't see or hear its listeners while it plays.",
          "Sí. La grabación no puede ver ni oír a quienes la escuchan mientras suena."
        ]
      ]
    ],
    "prompt": [
      "How did feedback change your next message?",
      "¿Cómo cambió tu siguiente mensaje al recibir una respuesta?"
    ],
    "prior": [
      "c11",
      "c02",
      "c15",
      "c12",
      "c04",
      "c03",
      "c06",
      "c13",
      "c16",
      "c05",
      "c14"
    ],
    "studio": true,
    "speak": [
      "I can define sender, receiver, message, channel, noise, feedback and context in my own words.",
      "Puedo definir emisor, receptor, mensaje, canal, ruido, retroalimentación y contexto con mis propias palabras."
    ],
    "practice": [
      "Use the word feedback to explain how a raised eyebrow changed what the speaker said next.",
      "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que dijo el hablante."
    ],
    "next": "u1-communication-barriers"
  },
  "u1-communication-barriers": {
    "num": "1.5",
    "qs": [
      [
        [
          "Your partner says, “Draw a line next to it.” What would best clarify the direction?",
          "Tu compañero dice: «Dibuja una línea al lado». ¿Qué aclararía mejor la instrucción?"
        ],
        [
          [
            "Draw it first, then check if it looks right.",
            "Nod, then draw it wherever it seems best.",
            "“Next to which shape, and on which side?”"
          ],
          [
            "Dibujarla y luego preguntar si está bien.",
            "Asentir y dibujarla donde te parezca.",
            "«¿Al lado de qué figura y de qué lado?»"
          ]
        ],
        2,
        [
          "Yes. This identifies the missing reference and position.",
          "Sí. Esto identifica la referencia y la posición que faltan."
        ]
      ],
      [
        [
          "A noisy fan can interrupt a message even when both people understand every word they hear.",
          "Un ventilador ruidoso puede interrumpir un mensaje aunque ambos entiendan cada palabra que oyen."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Physical noise can cover parts of a message.",
          "El ruido físico puede tapar partes del mensaje."
        ]
      ]
    ],
    "prompt": [
      "Which direction did you make clearer, and how?",
      "¿Qué instrucción aclaraste y cómo?"
    ],
    "prior": [
      "c02",
      "c11",
      "c03",
      "c04",
      "c05"
    ],
    "studio": true,
    "speak": [
      "I can give clear spoken directions using position words such as above, below, left of and next to.",
      "Puedo dar instrucciones orales claras usando palabras de posición como arriba, abajo, a la izquierda de y al lado de."
    ],
    "practice": [
      "Give a drawing direction, ask what your partner heard and clarify one detail.",
      "Da una indicación para dibujar, pregunta qué entendió tu compañero y aclara un detalle."
    ],
    "next": "u1-speech-anxiety"
  },
  "u1-speech-anxiety": {
    "num": "1.6",
    "qs": [
      [
        [
          "A speaker feels nervous before presenting. Which plan is most useful?",
          "Una persona siente nervios antes de presentar. ¿Qué plan es más útil?"
        ],
        [
          [
            "Rehearse a short opening and pause before speaking.",
            "Memorize every gesture and avoid any pause.",
            "Only practice silently by reading the slides."
          ],
          [
            "Ensayar un inicio breve y hacer una pausa antes de hablar.",
            "Memorizar cada gesto y evitar cualquier pausa.",
            "Practicar solo en silencio leyendo las diapositivas."
          ]
        ],
        0,
        [
          "These are manageable actions.",
          "Son acciones manejables."
        ]
      ],
      [
        [
          "Feeling nervous during practice means you should start over every time you hesitate.",
          "Sentir nervios al practicar significa que debes volver a empezar cada vez que dudes."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Pause, breathe and continue from your next idea.",
          "Haz una pausa, respira y sigue con tu próxima idea."
        ]
      ]
    ],
    "prompt": [
      "What helped you begin even with nerves?",
      "¿Qué te ayudó a empezar a pesar de los nervios?"
    ],
    "prior": [
      "c02",
      "c03",
      "c04",
      "c05",
      "c06"
    ],
    "studio": true,
    "speak": [
      "I can describe feelings and strategies with sentences like \"When I feel ___, I can ___.\"",
      "Puedo describir sentimientos y estrategias con oraciones como \"Cuando me siento ___, puedo ___\"."
    ],
    "practice": [
      "Try a calming technique, then say your opening sentence to one person.",
      "Prueba una técnica para calmarte y dile tu primera frase a una persona."
    ],
    "next": "u1-delivery-fundamentals"
  },
  "u1-delivery-fundamentals": {
    "num": "1.7",
    "qs": [
      [
        [
          "Your partner says your main idea was difficult to follow. What could you try?",
          "Tu compañero dice que fue difícil seguir tu idea principal. ¿Qué podrías intentar?"
        ],
        [
          [
            "Add a pause and emphasize the main idea.",
            "Speak faster to fit more information.",
            "Keep every sentence at the same emphasis."
          ],
          [
            "Añadir una pausa y enfatizar la idea principal.",
            "Hablar más rápido para incluir más información.",
            "Mantener el mismo énfasis en todas las oraciones."
          ]
        ],
        0,
        [
          "This gives the listener a clear signal.",
          "Esto ofrece una señal clara."
        ]
      ],
      [
        [
          "A pause just before a key word can help a listener notice it.",
          "Una pausa justo antes de una palabra clave puede ayudar a que el público la note."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A short silence can direct attention to what follows.",
          "Un silencio breve puede destacar lo que sigue."
        ]
      ]
    ],
    "prompt": [
      "Which delivery choice helped your main point stand out?",
      "¿Qué hiciste al hablar para destacar tu idea principal?"
    ],
    "prior": [
      "c01",
      "c02",
      "c03",
      "c04",
      "c05",
      "c06"
    ],
    "studio": true,
    "speak": [
      "I can use the communication-process vocabulary correctly in writing and in conversation.",
      "Puedo usar correctamente el vocabulario del proceso de comunicación al escribir y al conversar."
    ],
    "practice": [
      "Say the reminder twice. Ask which version made the meeting time clearer.",
      "Di el recordatorio dos veces. Pregunta en qué versión quedó más clara la hora de la reunión."
    ],
    "next": "u1-speaking-way"
  },
  "u1-speaking-way": {
    "num": "1.8",
    "qs": [
      [
        [
          "Maya’s sentence: “On Monday, the bench outside our library was empty.” The back row hears “bench” clearly, but Maya’s voice fades on “empty.” What should she try first?",
          "La oración de Maya: «El lunes, la banca frente a la biblioteca estaba vacía». La última fila oye «banca» con claridad, pero la voz de Maya se apaga al decir «vacía». ¿Qué debería probar primero?"
        ],
        [
          [
            "Pause longer before starting the sentence.",
            "Keep her volume steady through the last word.",
            "Point toward the bench as she speaks."
          ],
          [
            "Hacer una pausa más larga antes de empezar.",
            "Mantener el volumen hasta la última palabra.",
            "Señalar la banca mientras habla."
          ]
        ],
        1,
        [
          "This is Voice. The last word carries the point, so the back row needs to hear it too.",
          "Es la voz. La última palabra comunica la idea central y también debe oírse al fondo."
        ]
      ],
      [
        [
          "Jordan says, “After the storm, the narrow creek got wider.” Which movement would help the audience picture the change?",
          "Jordan dice: «Después de la tormenta, el arroyo se hizo más ancho». ¿Qué movimiento ayudaría al público a imaginar el cambio?"
        ],
        [
          [
            "Point to the floor each time he says “creek.”",
            "Keep both hands far apart throughout the story.",
            "Start with his hands close together and spread them as he says “wider.”"
          ],
          [
            "Señalar el suelo cada vez que dice «arroyo».",
            "Mantener las manos muy separadas durante todo el relato.",
            "Empezar con las manos juntas y separarlas al decir «más ancho»."
          ]
        ],
        2,
        [
          "Moving from narrow to wide lets the audience see the change as Jordan describes it. That’s Gestures.",
          "Al separar las manos, Jordan muestra el cambio mientras lo describe. Así se usan los gestos."
        ]
      ]
    ],
    "prompt": [
      "Which PVLEGS skill helped your partner follow your explanation?",
      "¿Qué habilidad de PVLEGS ayudó a tu compañero a seguir tu explicación?"
    ],
    "prior": [
      "c04",
      "c06"
    ],
    "studio": true,
    "speak": [
      "I can give a classmate feedback using PVLEGS words: one strength and one letter to try.",
      "Puedo dar retroalimentación a un compañero con las palabras de PVLEGS: una fortaleza y una letra para intentar."
    ],
    "practice": [
      "Use a PVLEGS term to name one strength and suggest one change.",
      "Usa un término de PVLEGS para señalar un acierto y proponer una mejora."
    ],
    "next": "u1-ethical-communication"
  },
  "u1-ethical-communication": {
    "num": "1.9",
    "qs": [
      [
        [
          "You paraphrase a library survey about reading. What should listeners hear?",
          "Parafraseas una encuesta de la biblioteca sobre la lectura. ¿Qué debe oír el público?"
        ],
        [
          [
            "The result alone, since you used your own words.",
            "The result first and the source only if someone asks.",
            "The name of the library’s survey and its result."
          ],
          [
            "Solo el resultado, porque usaste tus propias palabras.",
            "El resultado y la fuente solo si alguien pregunta.",
            "El nombre de la encuesta de la biblioteca y su resultado."
          ]
        ],
        2,
        [
          "A borrowed idea needs spoken credit even in your own words.",
          "Una idea ajena requiere atribución oral aunque uses tus palabras."
        ]
      ],
      [
        [
          "AI may only flag spelling and grammar errors. Which choice follows this rule?",
          "La IA solo puede señalar errores de ortografía y gramática. ¿Qué opción cumple esta regla?"
        ],
        [
          [
            "Write the conclusion yourself, ask AI to flag typos and disclose its help.",
            "Ask AI to write the conclusion, then name the tool at the end of your speech.",
            "Ask AI for the main arguments, then rewrite each one in your own words."
          ],
          [
            "Escribe tú la conclusión, pide a la IA que señale errores ortográficos y declara su ayuda.",
            "Pide a la IA que escriba la conclusión y menciona la herramienta al final del discurso.",
            "Pide a la IA los argumentos principales y luego expresa cada uno con tus propias palabras."
          ]
        ],
        0,
        [
          "You own the reasoning and wording. Disclosure does not expand the permission.",
          "El razonamiento y la redacción son tuyos. Declarar el uso no amplía el permiso."
        ]
      ]
    ],
    "prompt": [
      "How did you make it clear which idea came from your source?",
      "¿Cómo aclaraste qué idea provenía de tu fuente?"
    ],
    "prior": [
      "c08",
      "c10"
    ],
    "studio": true,
    "speak": [
      "I can paraphrase a rule and support it with an example.",
      "Puedo parafrasear una regla y apoyarla con un ejemplo."
    ],
    "practice": [
      "Name the Bike Club report as you share its finding about the repairs.",
      "Menciona el informe del club de bicicletas al explicar el resultado de las reparaciones."
    ],
    "next": "u1-keyword-rehearsal"
  },
  "u1-keyword-rehearsal": {
    "num": "1.10",
    "qs": [
      [
        [
          "You describe a mural from the left edge to the center and then to the right. Which pattern fits?",
          "Describes un mural de izquierda a centro y luego a derecha. ¿Qué orden usas?"
        ],
        [
          [
            "Time order",
            "Spatial",
            "Problem and solution"
          ],
          [
            "Cronológico",
            "Espacial",
            "Problema y solución"
          ]
        ],
        1,
        [
          "Each transition follows a location on the wall.",
          "Cada transición sigue una ubicación en la pared."
        ]
      ],
      [
        [
          "In round 1, you jump from the problem to the repair table. Listeners miss how the two connect. What should you try in round 2?",
          "En la primera ronda, pasas del problema a la mesa de reparación. El público no entiende la relación. ¿Qué puedes probar en la segunda ronda?"
        ],
        [
          [
            "Repeat the problem before describing the table.",
            "Pause longer before describing the repair table.",
            "Add “One solution is…” before the table."
          ],
          [
            "Repetir el problema antes de describir la mesa.",
            "Hacer una pausa más larga antes de describir la mesa.",
            "Añadir «Una solución es…» antes de hablar de la mesa."
          ]
        ],
        2,
        [
          "“One solution is…” tells listeners how the table could solve the problem.",
          "«Una solución es…» indica cómo la mesa podría resolver el problema."
        ]
      ]
    ],
    "prompt": [
      "Which keyword did you revise after rehearsal, and why?",
      "¿Qué palabra clave cambiaste después de ensayar y por qué?"
    ],
    "prior": [
      "c06",
      "c08"
    ],
    "studio": true,
    "speak": [
      "I can write key words and short phrases, not full sentences, to guide my speaking.",
      "Puedo escribir palabras clave y frases cortas, no oraciones completas, para guiar lo que digo."
    ],
    "practice": [
      "Use one keyword to explain a point without reading a full sentence.",
      "Usa una palabra clave para explicar una idea sin leer una oración completa."
    ],
    "next": "u2-audience-analysis"
  },
  "u2-audience-analysis": {
    "num": "2.1",
    "qs": [
      [
        [
          "Your audience knows little about your topic. What should you do first?",
          "Tu público sabe poco de tu tema. ¿Qué conviene hacer primero?"
        ],
        [
          [
            "Use technical terms to demonstrate expertise.",
            "Define essential terms and choose a familiar example.",
            "Change your evidence to fit what listeners prefer."
          ],
          [
            "Usar términos técnicos para demostrar experiencia.",
            "Definir términos esenciales y elegir un ejemplo conocido.",
            "Cambiar la evidencia según las preferencias del público."
          ]
        ],
        1,
        [
          "Correct: adaptation makes accurate information accessible.",
          "Correcto: la adaptación facilita el acceso a información precisa."
        ]
      ],
      [
        [
          "Knowing a listener’s age tells you what they believe about your topic.",
          "Saber la edad de una persona te dice qué piensa de tu tema."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Ask about interests and experience instead of guessing.",
          "Pregunta por sus intereses y experiencias en vez de adivinar."
        ]
      ]
    ],
    "prompt": [
      "Which example did you adapt for your listeners, and why?",
      "¿Qué ejemplo adaptaste para tu público y por qué?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain the same idea to two audiences using different examples.",
      "Puedo explicar una misma idea a dos públicos con ejemplos distintos."
    ],
    "practice": [
      "Explain the garden project to a beginner, then to an experienced gardener. Say what you changed.",
      "Explica el proyecto del huerto a un principiante y luego a alguien con experiencia. Di qué cambiaste."
    ],
    "next": "u2-listening-peer-feedback"
  },
  "u2-listening-peer-feedback": {
    "num": "2.2",
    "qs": [
      [
        [
          "Which comment is most useful after a practice speech?",
          "¿Qué comentario es más útil después de practicar un discurso?"
        ],
        [
          [
            "Your example helped me understand. Slow down slightly during the explanation.",
            "Your speech was fine.",
            "You should copy my entire delivery style."
          ],
          [
            "Tu ejemplo me ayudó a entender. Habla un poco más despacio durante la explicación.",
            "Tu discurso estuvo bien.",
            "Deberías copiar todo mi estilo de expresión."
          ]
        ],
        0,
        [
          "Correct: specific evidence and a manageable next step.",
          "Correcto: evidencia específica y un paso alcanzable."
        ]
      ],
      [
        [
          "Repeating the speaker’s main idea in your own words can help you check what you heard.",
          "Repetir la idea principal con tus propias palabras puede ayudarte a comprobar lo que entendiste."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A paraphrase gives the speaker a chance to clarify.",
          "Una paráfrasis permite que quien habla aclare su idea."
        ]
      ]
    ],
    "prompt": [
      "What strength did you notice, and what next step did you suggest?",
      "¿Qué fortaleza notaste y qué paso sugeriste?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can tell a speaker what worked and suggest one specific change.",
      "Puedo decirle a quien habló qué funcionó y sugerirle un cambio concreto."
    ],
    "practice": [
      "Tell a speaker one detail that worked and suggest a specific next step.",
      "Dile al orador qué detalle funcionó y sugiere un paso concreto para mejorar."
    ],
    "next": "u2-topic-and-purpose"
  },
  "u2-apa-references": {
    "num": "2.7",
    "qs": [
      [
        [
          "A generated reference gives the wrong author. What should you do?",
          "Una referencia generada tiene el autor incorrecto. ¿Qué debes hacer?"
        ],
        [
          [
            "Correct it using the source record and APA model.",
            "Keep it because Gale generated it.",
            "Remove the reference even though you use the source."
          ],
          [
            "Corrígela con el registro de la fuente y el modelo APA.",
            "Consérvala porque Gale la generó.",
            "Elimina la referencia aunque uses la fuente."
          ]
        ],
        0,
        [
          "Correct: you are responsible for checking generated references.",
          "Correcto: eres responsable de revisar las referencias generadas."
        ]
      ],
      [
        [
          "A web address alone gives readers a complete APA reference.",
          "Una dirección web por sí sola constituye una referencia completa en APA."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Identify the author, date, title and source as available.",
          "Identifica autor, fecha, título y fuente según los datos disponibles."
        ]
      ]
    ],
    "prompt": [
      "Which part of your reference did you verify and how?",
      "¿Qué parte de tu referencia verificaste y cómo?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain how I checked the author, date and title in a reference.",
      "Puedo explicar cómo verifiqué la autoría, la fecha y el título de una referencia."
    ],
    "practice": [
      "Walk a partner through an APA reference and point out one detail you checked against the source.",
      "Explica una referencia APA a un compañero y señala un detalle que verificaste en la fuente."
    ],
    "next": "u2-oral-citations"
  },
  "u2-oral-citations": {
    "num": "2.8",
    "qs": [
      [
        [
          "Which oral citation best lets listeners evaluate evidence?",
          "¿Qué cita oral permite evaluar mejor la evidencia?"
        ],
        [
          [
            "My research proves it.",
            "According to an article somewhere on the internet…",
            "According to the named author, whose relevant role I explain, in the named publication and year…"
          ],
          [
            "Mi investigación lo demuestra.",
            "Según un artículo en alguna parte de internet…",
            "Según el autor identificado, cuyo cargo pertinente explico, en la publicación y el año indicados…"
          ]
        ],
        2,
        [
          "Correct: this provides the four class cues.",
          "Correcto: ofrece las cuatro pistas de la clase."
        ]
      ],
      [
        [
          "Reading a long URL aloud is usually the clearest way to identify a source.",
          "Leer en voz alta una dirección web larga suele ser la forma más clara de identificar una fuente."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Name the author or organization and give useful context.",
          "Nombra al autor o la organización y da contexto útil."
        ]
      ]
    ],
    "prompt": [
      "How did you help listeners judge your source?",
      "¿Cómo ayudaste a tu público a evaluar la fuente?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can introduce a source aloud so listeners know who said it, where and when.",
      "Puedo presentar una fuente en voz alta para que se sepa quién lo dijo, dónde y cuándo."
    ],
    "practice": [
      "Introduce a fact aloud with the author, expertise, publication and date.",
      "Presenta un dato en voz alta e indica el autor, su experiencia, la publicación y la fecha."
    ],
    "next": "u2-thesis-organization"
  },
  "u2-thesis-organization": {
    "num": "2.9",
    "qs": [
      [
        [
          "Your research explains how a project began, developed and changed over time. Which pattern fits best?",
          "Tu investigación explica cómo un proyecto comenzó, se desarrolló y cambió con el tiempo. ¿Qué patrón encaja mejor?"
        ],
        [
          [
            "Topical, because every speech must use categories.",
            "Chronological, because the sequence is meaningful.",
            "Spatial, because every event happened somewhere."
          ],
          [
            "Temático, porque todo discurso debe usar categorías.",
            "Cronológico, porque la secuencia tiene sentido.",
            "Espacial, porque todo acontecimiento ocurrió en algún lugar."
          ]
        ],
        1,
        [
          "Correct: the audience follows the development in time.",
          "Correcto: el público sigue el desarrollo en el tiempo."
        ]
      ],
      [
        [
          "A thesis can preview how the main points fit together.",
          "Una tesis puede anticipar cómo se relacionan los puntos principales."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A clear thesis gives the points a common focus.",
          "Una tesis clara da un enfoque común a los puntos."
        ]
      ]
    ],
    "prompt": [
      "Why did you choose this order for your ideas?",
      "¿Por qué elegiste este orden para tus ideas?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can say my thesis and preview three points in order.",
      "Puedo decir mi tesis y anticipar tres puntos en orden."
    ],
    "practice": [
      "Say your thesis and explain why you ordered your three points that way.",
      "Di tu tesis y explica por qué organizaste tus tres puntos en ese orden."
    ],
    "next": "u2-speech-outlines"
  },
  "u2-speech-outlines": {
    "num": "2.10",
    "qs": [
      [
        [
          "Which detail should remain in a speaking outline?",
          "¿Qué detalle debe permanecer en un esquema de exposición?"
        ],
        [
          [
            "Source cues needed to cite evidence accurately.",
            "Every sentence of the preparation outline.",
            "Only the title of the speech."
          ],
          [
            "Pistas de la fuente necesarias para citar con precisión.",
            "Cada oración del esquema de preparación.",
            "Solo el título del discurso."
          ]
        ],
        0,
        [
          "Correct: brief does not mean losing attribution.",
          "Correcto: la brevedad no significa perder la atribución."
        ]
      ],
      [
        [
          "A preparation outline can contain fuller explanations than the notes you use to speak.",
          "Un esquema de preparación puede tener explicaciones más completas que tus notas para hablar."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Brief speaking cues help you look up and explain.",
          "Las pistas breves te ayudan a mirar al público y explicar."
        ]
      ]
    ],
    "prompt": [
      "Which cue helped you speak in your own words?",
      "¿Qué pista te ayudó a hablar con tus propias palabras?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain one idea aloud from a few words on my speaking outline.",
      "Puedo explicar una idea en voz alta con unas palabras de mi esquema."
    ],
    "practice": [
      "Use a short cue from your speaking outline to explain one idea without reading the full outline.",
      "Usa una pista breve de tu esquema para explicar una idea sin leer todo el esquema."
    ],
    "next": "u2-supporting-evidence"
  },
  "u2-supporting-evidence": {
    "num": "2.11",
    "qs": [
      [
        [
          "Your source describes one person’s experience. Which use is most defensible?",
          "Tu fuente describe la experiencia de una persona. ¿Qué uso es más defendible?"
        ],
        [
          [
            "Prove that all people had the same experience.",
            "Present it as an attributed example and explain its limits.",
            "Report it as a statistic for the whole population."
          ],
          [
            "Demostrar que todas las personas tuvieron la misma experiencia.",
            "Presentarla como ejemplo atribuido y explicar sus límites.",
            "Presentarla como estadística de toda la población."
          ]
        ],
        1,
        [
          "Correct: it can illustrate without overgeneralizing.",
          "Correcto: puede ilustrar sin generalizar en exceso."
        ]
      ],
      [
        [
          "After giving a statistic, you can assume everyone knows how it supports your point.",
          "Después de dar una estadística, puedes suponer que todos saben cómo respalda tu idea."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Explain the link between the number and the point.",
          "Explica el vínculo entre la cifra y tu idea."
        ]
      ]
    ],
    "prompt": [
      "How did your evidence support one main point?",
      "¿Cómo respaldó tu evidencia un punto principal?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can give evidence and tell listeners how it supports my point.",
      "Puedo presentar pruebas y explicar cómo respaldan mi idea."
    ],
    "practice": [
      "State a point, give one example and explain how it supports the point.",
      "Presenta una idea, da un ejemplo y explica cómo la respalda."
    ],
    "next": "u3-informative-foundations"
  },
  "u3-informative-foundations": {
    "num": "3.1",
    "qs": [
      [
        [
          "Which purpose fits this Heritage Month speech?",
          "¿Qué propósito corresponde a este discurso del Mes de la Herencia?"
        ],
        [
          [
            "Convince the audience to agree with every decision the person made.",
            "Explain the person’s contributions with credible evidence.",
            "List dates without explaining their significance."
          ],
          [
            "Convencer al público de que apruebe cada decisión de la persona.",
            "Explicar las contribuciones de la persona con evidencia confiable.",
            "Enumerar fechas sin explicar su importancia."
          ]
        ],
        1,
        [
          "Yes. The goal is informed understanding.",
          "Sí. El objetivo es comprender con información."
        ]
      ],
      [
        [
          "Explaining how a tradition developed can be an informative purpose.",
          "Explicar cómo surgió una tradición puede ser un propósito informativo."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "The goal is to help listeners understand a subject.",
          "La meta es ayudar al público a entender un tema."
        ]
      ]
    ],
    "prompt": [
      "What can listeners now explain because of your talk?",
      "¿Qué puede explicar ahora el público gracias a tu presentación?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain to a partner how my opening informs or persuades.",
      "Puedo explicarle a un compañero cómo mi introducción informa o persuade."
    ],
    "practice": [
      "Say one sentence to inform, then change it to persuade. Explain how your purpose changed.",
      "Di una oración para informar y luego cámbiala para persuadir. Explica cómo cambió tu propósito."
    ],
    "next": "u3-speech-openings-closings"
  },
  "u3-speech-openings-closings": {
    "num": "3.2",
    "qs": [
      [
        [
          "Which closing choice helps listeners remember the message?",
          "¿Qué cierre ayuda al público a recordar el mensaje?"
        ],
        [
          [
            "Introduce a new major achievement without evidence.",
            "Repeat every sentence of the introduction.",
            "Reinforce the thesis and return to the opening image."
          ],
          [
            "Introducir otro logro importante sin evidencia.",
            "Repetir cada oración de la introducción.",
            "Reforzar la tesis y volver a la imagen inicial."
          ]
        ],
        2,
        [
          "Yes. This gives the speech a sense of completion.",
          "Sí. Esto da sentido de cierre al discurso."
        ]
      ],
      [
        [
          "An introduction should leave the audience guessing about the topic until the conclusion.",
          "La introducción debe dejar al público adivinando el tema hasta la conclusión."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "An opening can spark curiosity and still identify the topic.",
          "Puedes despertar curiosidad y presentar el tema a la vez."
        ]
      ]
    ],
    "prompt": [
      "How did you connect your opening to your closing?",
      "¿Cómo conectaste el inicio con el cierre?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can deliver my opening and guide listeners into my first point.",
      "Puedo presentar mi introducción y guiar al público hacia mi primer punto."
    ],
    "practice": [
      "Deliver your opening and use a transition to lead into your first point.",
      "Presenta tu introducción y usa una transición para pasar al primer punto."
    ],
    "next": "u3-roots-achievements"
  },
  "u3-roots-achievements": {
    "num": "3.3",
    "qs": [
      [
        [
          "What belongs on an effective achievements slide?",
          "¿Qué corresponde a una diapositiva eficaz de logros?"
        ],
        [
          [
            "A short phrase naming a verified achievement and an appropriate visual.",
            "The entire biography copied into one paragraph.",
            "An impressive date you have not verified."
          ],
          [
            "Una frase breve que nombra un logro verificado y una imagen apropiada.",
            "Toda la biografía copiada en un párrafo.",
            "Una fecha impresionante que no has verificado."
          ]
        ],
        0,
        [
          "Yes. Explain details and sources aloud.",
          "Sí. Explica los detalles y las fuentes en voz alta."
        ]
      ],
      [
        [
          "A list of dates by itself explains how someone’s early life shaped a later achievement.",
          "Una lista de fechas por sí sola explica cómo la infancia influyó en un logro posterior."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Use evidence to connect a specific experience with an achievement.",
          "Usa evidencia para conectar una experiencia concreta con un logro."
        ]
      ]
    ],
    "prompt": [
      "Which early experience helped explain a later achievement?",
      "¿Qué experiencia temprana ayudó a explicar un logro posterior?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can use a short slide phrase to explain an achievement in my own words.",
      "Puedo usar una frase de la diapositiva para explicar un logro con mis propias palabras."
    ],
    "practice": [
      "Point to a short slide phrase and explain how an early experience shaped an achievement.",
      "Señala una frase de la diapositiva y explica cómo una experiencia temprana influyó en un logro."
    ],
    "next": "u3-challenges-legacy"
  },
  "u3-challenges-legacy": {
    "num": "3.4",
    "qs": [
      [
        [
          "Which statement is the strongest legacy explanation?",
          "¿Cuál es la explicación de legado más sólida?"
        ],
        [
          [
            "They were amazing, so everything changed.",
            "A source connects their work to a later change, and I explain the link.",
            "A later event happened, so their work must have caused it."
          ],
          [
            "Fue una persona increíble, así que todo cambió.",
            "Una fuente conecta su obra con un cambio posterior y explico el vínculo.",
            "Ocurrió un hecho posterior, así que su obra debió causarlo."
          ]
        ],
        1,
        [
          "Yes. Evidence supports the connection.",
          "Sí. La evidencia respalda la conexión."
        ]
      ],
      [
        [
          "An example of a change that continues today can help explain a person’s legacy.",
          "Un cambio que continúa hoy puede ayudar a explicar el legado de una persona."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Show who still benefits or what still happens.",
          "Muestra quién se sigue beneficiando o qué sigue ocurriendo."
        ]
      ]
    ],
    "prompt": [
      "What example made the person’s impact clear?",
      "¿Qué ejemplo aclaró el impacto de esa persona?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain how a person’s response to a challenge still matters today.",
      "Puedo explicar por qué la forma en que una persona superó un reto sigue siendo importante hoy."
    ],
    "practice": [
      "Explain one obstacle and connect the response to a lasting impact.",
      "Explica un obstáculo y relaciona la respuesta con un efecto duradero."
    ],
    "next": "u3-true-stories"
  },
  "u3-true-stories": {
    "num": "3.5",
    "qs": [
      [
        [
          "A source describes an event but gives no dialogue. What should you do?",
          "Una fuente describe un hecho sin diálogo. ¿Qué debes hacer?"
        ],
        [
          [
            "Invent dialogue to make the audience interested.",
            "Drop the source and tell any story you remember.",
            "Retell the verified event and explain its significance."
          ],
          [
            "Inventar diálogo para interesar al público.",
            "Omitir la fuente y contar cualquier historia que recuerdes.",
            "Relatar el hecho verificado y explicar su importancia."
          ]
        ],
        2,
        [
          "Yes. Use what the evidence supports.",
          "Sí. Usa lo que respalda la evidencia."
        ]
      ],
      [
        [
          "You can make a true story vivid using a detail documented in a source.",
          "Puedes dar vida a una historia real con un detalle documentado en una fuente."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A verified detail adds interest without inventing facts.",
          "Un detalle verificado despierta interés sin inventar hechos."
        ]
      ]
    ],
    "prompt": [
      "Which verified detail helped your listeners picture the story?",
      "¿Qué detalle verificado ayudó al público a imaginar la historia?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can tell a brief true story and explain how it supports my point.",
      "Puedo contar una historia real breve y explicar cómo respalda mi idea."
    ],
    "practice": [
      "Tell a brief true story in order and connect it to a main point.",
      "Cuenta una historia real breve en orden y relaciónala con un punto principal."
    ],
    "next": "u3-presentation-aids"
  },
  "u3-presentation-aids": {
    "num": "3.6",
    "qs": [
      [
        [
          "What should you do before using a historical photo?",
          "¿Qué debes hacer antes de usar una foto histórica?"
        ],
        [
          [
            "Verify its source and context, check reuse rights, credit and explain it.",
            "Assume the first image in a search is accurate.",
            "Use the image without discussing what it shows."
          ],
          [
            "Verificar fuente y contexto, revisar derechos de uso, acreditarla y explicarla.",
            "Suponer que la primera imagen del buscador es precisa.",
            "Usar la imagen sin explicar qué muestra."
          ]
        ],
        0,
        [
          "Yes. Accuracy, permission and explanation all matter.",
          "Sí. Importan precisión, permiso y explicación."
        ]
      ],
      [
        [
          "If a graph is on the screen, listeners can always tell which pattern matters.",
          "Si hay una gráfica en pantalla, el público siempre sabe qué patrón importa."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Point out the pattern and explain its meaning aloud.",
          "Señala el patrón y explica su significado en voz alta."
        ]
      ]
    ],
    "prompt": [
      "How did your visual help explain one idea?",
      "¿Cómo ayudó tu apoyo visual a explicar una idea?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can credit an image aloud and explain what it shows.",
      "Puedo mencionar la fuente de una imagen en voz alta y explicar qué muestra."
    ],
    "practice": [
      "Show a visual, credit its source and explain what it helps listeners understand.",
      "Muestra una imagen, menciona la fuente y explica qué ayuda a comprender."
    ],
    "next": "u3-rehearse-revise"
  },
  "u3-rehearse-revise": {
    "num": "3.7",
    "qs": [
      [
        [
          "Your timed rehearsal runs long. Which change is best first?",
          "Tu ensayo cronometrado dura demasiado. ¿Qué cambio conviene primero?"
        ],
        [
          [
            "Remove all source citations.",
            "Trim less relevant detail and rehearse again.",
            "Read the entire script at maximum speed."
          ],
          [
            "Eliminar todas las citas de fuentes.",
            "Reducir detalles menos pertinentes y volver a ensayar.",
            "Leer el guion completo a máxima velocidad."
          ]
        ],
        1,
        [
          "Yes. Protect meaning and evidence.",
          "Sí. Protege significado y evidencia."
        ]
      ],
      [
        [
          "Repeating a short section after feedback can show whether the revision worked.",
          "Repetir una sección breve después de recibir comentarios puede mostrar si el cambio funcionó."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Compare the two attempts against one goal.",
          "Compara los dos intentos según una meta."
        ]
      ]
    ],
    "prompt": [
      "What did you change on the second try, and why?",
      "¿Qué cambiaste en el segundo intento y por qué?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can ask for specific feedback and deliver a revised section.",
      "Puedo pedir comentarios concretos y presentar una parte mejorada."
    ],
    "practice": [
      "Ask a partner which part was unclear, then rehearse that part again.",
      "Pregunta a un compañero qué parte le resultó confusa y vuelve a ensayarla."
    ],
    "next": "u4-delivery-methods"
  },
  "u4-delivery-methods": {
    "num": "4.1",
    "qs": [
      [
        [
          "Which method best fits a prepared live how-to speech?",
          "¿Qué método se adapta mejor a un discurso de demostración preparado que se presenta en vivo?"
        ],
        [
          [
            "Read a long script while handling the props.",
            "Arrive without rehearsing the process.",
            "Rehearse the steps and speak from short cue notes."
          ],
          [
            "Leer un guion largo mientras manejas los objetos.",
            "Llegar sin ensayar el proceso.",
            "Ensayar los pasos y hablar con notas breves."
          ]
        ],
        2,
        [
          "Yes. This is extemporaneous delivery.",
          "Sí. Esta es una exposición extemporánea."
        ]
      ],
      [
        [
          "A speaker who prepares an outline and speaks from keywords is reading a manuscript.",
          "Quien prepara un esquema y habla con palabras clave está leyendo un manuscrito."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "A manuscript is read word for word.",
          "Un manuscrito se lee palabra por palabra."
        ]
      ]
    ],
    "prompt": [
      "How did your delivery method help the audience follow along?",
      "¿Cómo ayudó tu forma de hablar al público a seguir la demostración?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can demonstrate two delivery methods and explain which fits my audience.",
      "Puedo demostrar dos formas de presentar y explicar cuál se adapta a mi público."
    ],
    "practice": [
      "Demonstrate two ways to deliver a line and explain which suits your audience.",
      "Demuestra dos formas de decir una frase y explica cuál se adapta mejor a tu público."
    ],
    "next": "u4-concrete-directions"
  },
  "u4-concrete-directions": {
    "num": "4.2",
    "qs": [
      [
        [
          "Which direction is easiest for a beginner to follow?",
          "¿Qué instrucción es más fácil de seguir para principiantes?"
        ],
        [
          [
            "Place the paper flat with the short edge facing you.",
            "Set it up the normal way.",
            "Make it look good."
          ],
          [
            "Coloca el papel plano con el borde corto hacia ti.",
            "Prepáralo de la manera normal.",
            "Haz que quede bien."
          ]
        ],
        0,
        [
          "Yes. The object and position are clear.",
          "Sí. El objeto y la posición son claros."
        ]
      ],
      [
        [
          "“Once the paper is folded” signals when to start the next action.",
          "«Una vez doblado el papel» indica cuándo empezar la siguiente acción."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A transition can include a visible checkpoint.",
          "Una transición puede incluir una señal visible."
        ]
      ]
    ],
    "prompt": [
      "Which instruction did you make more precise?",
      "¿Qué instrucción hiciste más precisa?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can give precise directions and signal what comes next.",
      "Puedo dar instrucciones precisas e indicar qué sigue."
    ],
    "practice": [
      "Replace a vague instruction with an exact action and amount. Say what comes next.",
      "Cambia una indicación vaga por una acción y una cantidad precisas. Di qué sigue."
    ],
    "next": "u4-plan-process"
  },
  "u4-plan-process": {
    "num": "4.3",
    "qs": [
      [
        [
          "Which plan best meets the demonstration assignment?",
          "¿Qué plan cumple mejor la tarea de demostración?"
        ],
        [
          [
            "Choose a dangerous process because it looks dramatic.",
            "Choose a safe, approved process and rehearse its visible steps.",
            "Use a slideshow only and assume props are optional."
          ],
          [
            "Elegir un proceso peligroso porque parece dramático.",
            "Elegir un proceso seguro y autorizado y ensayar sus pasos visibles.",
            "Usar solo diapositivas y suponer que los objetos son opcionales."
          ]
        ],
        1,
        [
          "Yes. It supports a teachable live demonstration.",
          "Sí. Apoya una demostración en vivo que se puede enseñar."
        ]
      ],
      [
        [
          "A demonstration should wait until the last step to name the materials beginners need.",
          "Una demostración debe esperar hasta el último paso para nombrar los materiales necesarios."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "List materials early so listeners can prepare.",
          "Nombra los materiales al inicio para que el público se prepare."
        ]
      ]
    ],
    "prompt": [
      "Which step would a beginner need you to slow down for?",
      "¿En qué paso tendrías que ir más despacio para un principiante?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can guide a partner through a safe process with clear spoken directions.",
      "Puedo guiar a un compañero con instrucciones orales claras y seguras."
    ],
    "practice": [
      "Talk a partner through the steps using clear commands and a safety reminder.",
      "Guía a un compañero con instrucciones claras y un recordatorio de seguridad."
    ],
    "next": "u4-step-visuals"
  },
  "u4-step-visuals": {
    "num": "4.4",
    "qs": [
      [
        [
          "What makes a photo of a demonstration step useful?",
          "¿Qué hace útil una foto de un paso?"
        ],
        [
          [
            "The background is visually busy.",
            "It shows a different action from the live demo.",
            "The action and its result are visible, with a clear label."
          ],
          [
            "El fondo está recargado.",
            "Muestra una acción distinta a la demostración en vivo.",
            "La acción y su resultado son visibles, con una etiqueta clara."
          ]
        ],
        2,
        [
          "Yes. It supports repeatable directions.",
          "Sí. Apoya instrucciones que se pueden repetir."
        ]
      ],
      [
        [
          "Showing a close-up at the moment you explain a small movement can help beginners.",
          "Mostrar un primer plano justo al explicar un movimiento pequeño puede ayudar a principiantes."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Match the image to the current action.",
          "Haz que la imagen coincida con la acción actual."
        ]
      ]
    ],
    "prompt": [
      "What detail did your visual make easier to see?",
      "¿Qué detalle se vio mejor con tu apoyo visual?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can point to a photo and explain what changes at that step.",
      "Puedo señalar una foto y explicar qué cambia en ese paso."
    ],
    "practice": [
      "Point to each step photo and tell listeners what change to look for.",
      "Señala cada foto y explica qué cambio debe observar el público."
    ],
    "next": "u4-props-and-speaking"
  },
  "u4-props-and-speaking": {
    "num": "4.5",
    "qs": [
      [
        [
          "What should you do after showing a key step?",
          "¿Qué debes hacer después de mostrar un paso clave?"
        ],
        [
          [
            "Pause, show the result and explain what it means.",
            "Hide the object immediately and read the next paragraph.",
            "Keep moving without naming the next action."
          ],
          [
            "Haz una pausa, muestra el resultado y explica qué significa.",
            "Oculta el objeto de inmediato y lee el siguiente párrafo.",
            "Sigue moviéndote sin nombrar la acción siguiente."
          ]
        ],
        0,
        [
          "Yes. The audience sees how the step worked.",
          "Sí. El público ve cómo funcionó el paso."
        ]
      ],
      [
        [
          "Putting a prop down between steps can bring attention back to the speaker.",
          "Dejar un objeto a un lado entre pasos puede devolver la atención a quien habla."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Show each object when it supports the explanation.",
          "Muestra cada objeto cuando ayude a explicar."
        ]
      ]
    ],
    "prompt": [
      "How did you balance showing the prop and speaking to listeners?",
      "¿Cómo combinaste mostrar el objeto y hablar al público?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain a step while showing it to my audience.",
      "Puedo explicar un paso mientras se lo muestro al público."
    ],
    "practice": [
      "Explain a step while using a prop, then check whether the audience can follow.",
      "Explica un paso mientras usas un objeto y comprueba si el público puede seguirte."
    ],
    "next": "u4-demo-rehearsal"
  },
  "u4-demo-rehearsal": {
    "num": "4.6",
    "qs": [
      [
        [
          "What should you do if a prop becomes unsafe?",
          "¿Qué debes hacer si un objeto se vuelve inseguro?"
        ],
        [
          [
            "Continue quickly so you stay within the time limit.",
            "Stop the demonstration and notify the teacher.",
            "Ask another student to take over immediately."
          ],
          [
            "Continuar rápido para respetar el límite de tiempo.",
            "Detener la demostración y avisar al profesor.",
            "Pedir a otro estudiante que continúe de inmediato."
          ]
        ],
        1,
        [
          "Yes. Do not continue an unsafe task.",
          "Sí. No continúes una tarea insegura."
        ]
      ],
      [
        [
          "Timing only the explanation gives the full length of a demonstration with setup and cleanup.",
          "Medir solo la explicación da la duración total de una demostración que incluye preparación y limpieza."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Time every action in the run-through.",
          "Mide cada acción durante el ensayo."
        ]
      ]
    ],
    "prompt": [
      "What will you do if your demonstration runs long?",
      "¿Qué harás si tu demostración dura demasiado?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can rehearse a difficult step aloud and explain my backup plan.",
      "Puedo ensayar en voz alta un paso difícil y explicar mi plan alternativo."
    ],
    "practice": [
      "Rehearse the slowest step aloud and explain what you will do if a prop fails.",
      "Ensaya en voz alta el paso más lento y explica qué harás si falla un objeto."
    ],
    "next": "u5-stories-attention"
  },
  "u5-stories-attention": {
    "num": "5.1",
    "qs": [
      [
        [
          "Which feature gives a narrative meaning?",
          "¿Qué da significado a una narración?"
        ],
        [
          [
            "A list of every event.",
            "A change and its significance.",
            "A story with no connection to the point."
          ],
          [
            "Una lista de cada suceso.",
            "Un cambio y su significado.",
            "Una historia sin conexión con la idea."
          ]
        ],
        1,
        [
          "A change helps listeners understand why the event matters.",
          "Un cambio ayuda al público a comprender por qué importa el suceso."
        ]
      ],
      [
        [
          "An unusual event automatically tells listeners why the story matters to you.",
          "Un suceso poco común explica automáticamente por qué te importa la historia."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Show what changed for you.",
          "Explica qué cambió para ti."
        ]
      ]
    ],
    "prompt": [
      "What do you want listeners to understand about this moment?",
      "¿Qué quieres que el público entienda de este momento?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can tell an anecdote and explain how it draws listeners into a story.",
      "Puedo contar una anécdota y explicar cómo capta la atención del público."
    ],
    "practice": [
      "Retell an anecdote and explain how it draws listeners into a longer narrative.",
      "Cuenta una anécdota y explica cómo despierta el interés por una narración más larga."
    ],
    "next": "u5-choose-story"
  },
  "u5-choose-story": {
    "num": "5.2",
    "qs": [
      [
        [
          "Which topic is suitable for this assignment?",
          "¿Qué tema es adecuado para esta tarea?"
        ],
        [
          [
            "A true, focused event you feel comfortable sharing.",
            "A dramatic event invented for a stronger ending.",
            "A private experience you feel pressured to reveal."
          ],
          [
            "Un suceso verdadero y concreto que te sientas cómodo compartiendo.",
            "Un suceso dramático inventado para mejorar el final.",
            "Una experiencia privada que sientes presión por revelar."
          ]
        ],
        0,
        [
          "Authenticity and choice are central.",
          "La autenticidad y la elección son fundamentales."
        ]
      ],
      [
        [
          "One small moment can support a full story if something important changes.",
          "Un momento breve puede sostener una historia completa si algo importante cambia."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "A focused scene leaves room for meaningful detail.",
          "Una escena concreta deja espacio para detalles importantes."
        ]
      ]
    ],
    "prompt": [
      "Why did you select this particular moment?",
      "¿Por qué elegiste este momento en particular?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can tell a partner the lesson of a story I am comfortable sharing.",
      "Puedo contar a un compañero la enseñanza de una historia que quiero compartir."
    ],
    "practice": [
      "Summarize a story you feel comfortable sharing and tell a partner its lesson.",
      "Resume una historia que quieras compartir y explica a un compañero qué aprendiste."
    ],
    "next": "u5-narrative-arc"
  },
  "u5-narrative-arc": {
    "num": "5.3",
    "qs": [
      [
        [
          "Which moment is the turning point in the piano example?",
          "¿Cuál es el punto de giro en el ejemplo del piano?"
        ],
        [
          [
            "The speaker arrives at school.",
            "The speaker summarizes the lesson at the end.",
            "The friend counts in and the speaker starts again."
          ],
          [
            "El orador llega a la escuela.",
            "El orador resume la enseñanza al final.",
            "El amigo marca el ritmo y el orador vuelve a empezar."
          ]
        ],
        2,
        [
          "That moment changes the direction of the action.",
          "Ese momento cambia el rumbo de la acción."
        ]
      ],
      [
        [
          "A turning point must be the final sentence of a story.",
          "El momento decisivo debe ser la última oración de una historia."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Listeners often need to hear what happened after the change.",
          "A menudo el público necesita saber qué pasó después del cambio."
        ]
      ]
    ],
    "prompt": [
      "How did the turning point change what happened next?",
      "¿Cómo cambió el momento decisivo lo que pasó después?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can use time words to guide a listener through a turning point.",
      "Puedo usar expresiones de tiempo para guiar al público por un momento decisivo."
    ],
    "practice": [
      "Tell what happened before, during and after the turning point.",
      "Cuenta qué pasó antes, durante y después del momento decisivo."
    ],
    "next": "u5-vivid-details"
  },
  "u5-vivid-details": {
    "num": "5.4",
    "qs": [
      [
        [
          "Which revision helps the audience picture a moment?",
          "¿Qué revisión ayuda al público a imaginar un momento?"
        ],
        [
          [
            "It was an amazing and unforgettable day.",
            "I will add a conversation that never happened.",
            "My shoes squeaked on the silent gym floor."
          ],
          [
            "Fue un día increíble e inolvidable.",
            "Añadiré una conversación que nunca ocurrió.",
            "Mis zapatos chirriaron sobre el piso del gimnasio silencioso."
          ]
        ],
        2,
        [
          "Sound and setting create a specific image.",
          "El sonido y el lugar crean una imagen concreta."
        ]
      ],
      [
        [
          "The sound of a chair scraping can help listeners imagine a classroom scene.",
          "El sonido de una silla que se arrastra puede ayudar al público a imaginar un aula."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Sensory detail gives a listener something specific to imagine.",
          "Un detalle sensorial da al público algo concreto que imaginar."
        ]
      ]
    ],
    "prompt": [
      "Which detail brought your scene to life?",
      "¿Qué detalle dio vida a tu escena?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can describe a moment so a listener can picture it.",
      "Puedo describir un momento para que quien me escucha pueda imaginarlo."
    ],
    "practice": [
      "Describe a moment with two sensory details. Ask what your listener pictured.",
      "Describe un momento con dos detalles sensoriales. Pregunta qué imaginó quien te escuchaba."
    ],
    "next": "u5-narrative-rehearsal"
  },
  "u5-narrative-rehearsal": {
    "num": "5.5",
    "qs": [
      [
        [
          "What is the best way to revise after a rushed rehearsal?",
          "¿Cuál es la mejor revisión después de un ensayo apresurado?"
        ],
        [
          [
            "Speak faster throughout the story.",
            "Remove less important details and practice the key moments again.",
            "Read a complete script to avoid pausing."
          ],
          [
            "Hablar más rápido durante toda la historia.",
            "Eliminar detalles menos importantes y volver a practicar los momentos clave.",
            "Leer un guion completo para evitar pausas."
          ]
        ],
        1,
        [
          "Keep the meaning while improving pace.",
          "Conserva el significado y mejora el ritmo."
        ]
      ],
      [
        [
          "The only way to improve narrative timing is to speak faster throughout.",
          "La única forma de mejorar el tiempo de una narración es hablar más rápido todo el tiempo."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Trim distractions and pause at key moments.",
          "Quita detalles que distraen y haz pausas en momentos clave."
        ]
      ]
    ],
    "prompt": [
      "How did your pacing change the way the story sounded?",
      "¿Cómo cambió el ritmo la forma en que sonó la historia?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can tell my story aloud from keywords without reading a script.",
      "Puedo contar mi historia en voz alta con palabras clave sin leer un guion."
    ],
    "practice": [
      "Tell your story in three to five minutes using only keywords for reminders.",
      "Cuenta tu historia en tres a cinco minutos usando solo palabras clave como apoyo."
    ],
    "next": "u6-understanding-persuasion"
  },
  "u6-understanding-persuasion": {
    "num": "6.3",
    "qs": [
      [
        [
          "A speaker explains a bus schedule and asks listeners to support a later bus. What makes the message persuasive?",
          "Un orador explica el horario del autobús y pide apoyo para un servicio más tarde. ¿Qué hace persuasivo el mensaje?"
        ],
        [
          [
            "It mentions transportation.",
            "It asks listeners to support a change.",
            "It includes information."
          ],
          [
            "Menciona el transporte.",
            "Pide al público que apoye un cambio.",
            "Incluye información."
          ]
        ],
        1,
        [
          "The speaker seeks a decision or action.",
          "El orador busca una decisión o acción."
        ]
      ],
      [
        [
          "Asking classmates to change a school policy is a persuasive purpose.",
          "Pedir a tus compañeros que cambien una norma escolar tiene un propósito persuasivo."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "The speaker is asking listeners to act.",
          "Quien habla pide que el público actúe."
        ]
      ]
    ],
    "prompt": [
      "What action or belief did you ask listeners to consider?",
      "¿Qué acción o idea pediste al público que considerara?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain what a speaker wants the audience to do and cite a clue.",
      "Puedo explicar qué quiere el orador que haga el público y mencionar una pista."
    ],
    "practice": [
      "Identify the response the speaker wants and quote a phrase that led you to that conclusion.",
      "Identifica la reacción que busca el orador y cita una frase que te llevó a esa conclusión."
    ],
    "next": "u6-ethos-pathos-logos"
  },
  "u6-ethos-pathos-logos": {
    "num": "6.4",
    "qs": [
      [
        [
          "A fictional ad shows a sad student unable to join a club because of transportation. Which appeal is most prominent?",
          "Un anuncio ficticio muestra a un estudiante triste que no puede participar en un club por falta de transporte. ¿Qué recurso predomina?"
        ],
        [
          [
            "Ethos",
            "Pathos",
            "Logos"
          ],
          [
            "Ethos",
            "Pathos",
            "Logos"
          ]
        ],
        1,
        [
          "The image invites empathy.",
          "La imagen invita a sentir empatía."
        ]
      ],
      [
        [
          "An emotional story proves a numerical claim by itself.",
          "Una historia emotiva demuestra por sí sola una afirmación numérica."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Emotion can build concern. A numerical claim needs evidence.",
          "La emoción puede generar interés. Una afirmación numérica necesita evidencia."
        ]
      ]
    ],
    "prompt": [
      "Which appeal did you use and how did it help?",
      "¿Qué recurso persuasivo usaste y cómo te ayudó?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain to a partner how an ad tries to persuade us.",
      "Puedo explicarle a un compañero cómo intenta persuadirnos un anuncio."
    ],
    "practice": [
      "Explain how an ad uses one appeal and judge whether it supports the claim.",
      "Explica cómo usa un anuncio un recurso persuasivo y evalúa si respalda la afirmación."
    ],
    "next": "u6-debatable-question"
  },
  "u6-debatable-question": {
    "num": "6.5",
    "qs": [
      [
        [
          "Which question best supports an evidence-based position?",
          "¿Qué pregunta permite mejor una postura basada en evidencia?"
        ],
        [
          [
            "Should the library extend its evening hours?",
            "How many libraries are in the city?",
            "Why do only careless people oppose longer hours?"
          ],
          [
            "¿Debería la biblioteca ampliar su horario nocturno?",
            "¿Cuántas bibliotecas hay en la ciudad?",
            "¿Por qué solo las personas irresponsables se oponen a ampliar el horario?"
          ]
        ],
        0,
        [
          "Benefits and costs can be investigated and debated.",
          "Se pueden investigar y debatir beneficios y costos."
        ]
      ],
      [
        [
          "A debatable question can have more than one defensible answer.",
          "Una pregunta debatible puede tener más de una respuesta defendible."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Reasonable disagreement gives you positions to evaluate.",
          "Un desacuerdo razonable permite evaluar distintas posturas."
        ]
      ]
    ],
    "prompt": [
      "Why might someone reasonably disagree with your position?",
      "¿Por qué podría alguien discrepar razonablemente de tu postura?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can ask a debatable question and describe both positions aloud.",
      "Puedo plantear una pregunta debatible y explicar las dos posturas en voz alta."
    ],
    "practice": [
      "Ask a debatable question aloud and explain what evidence each side would need.",
      "Plantea en voz alta una pregunta debatible y explica qué pruebas necesitaría cada parte."
    ],
    "next": "u6-claim-arguments"
  },
  "u6-claim-arguments": {
    "num": "6.6",
    "qs": [
      [
        [
          "Which addition turns a claim and statistic into a stronger argument?",
          "¿Qué añadido convierte una afirmación y una estadística en un argumento más sólido?"
        ],
        [
          [
            "Repeat the statistic in a louder voice.",
            "Add an unrelated number from a credible source.",
            "Explain why the statistic supports the specific claim and why it matters."
          ],
          [
            "Repetir la estadística en voz más alta.",
            "Añadir un número sin relación de una fuente creíble.",
            "Explicar por qué la estadística apoya la afirmación concreta y por qué importa."
          ]
        ],
        2,
        [
          "Reasoning makes the connection visible.",
          "El razonamiento hace visible la conexión."
        ]
      ],
      [
        [
          "A reason explains why a listener should accept your claim.",
          "Una razón explica por qué el público debería aceptar tu afirmación."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Connect the reason to specific evidence.",
          "Relaciona la razón con evidencia concreta."
        ]
      ]
    ],
    "prompt": [
      "How did your reason connect the evidence to your claim?",
      "¿Cómo conectó tu razón la evidencia con tu afirmación?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can state my claim and preview three reasons that support it.",
      "Puedo expresar mi postura y anticipar tres razones que la respaldan."
    ],
    "practice": [
      "State your claim and preview three different reasons that support it.",
      "Expón tu postura y anticipa tres razones distintas que la respalden."
    ],
    "next": "u6-evidence-map"
  },
  "u6-evidence-map": {
    "num": "6.7",
    "qs": [
      [
        [
          "What should you do if your evidence map has an empty row?",
          "¿Qué debes hacer si tu mapa de evidencia tiene una fila vacía?"
        ],
        [
          [
            "Copy evidence from an unrelated argument.",
            "Mark the gap and research a source relevant to that claim.",
            "Invent a plausible statistic until you find one."
          ],
          [
            "Copia evidencia de otro argumento sin relación.",
            "Marca la carencia e investiga una fuente pertinente para esa afirmación.",
            "Inventa una estadística plausible hasta encontrar una."
          ]
        ],
        1,
        [
          "A missing source is a research task, not a reason to fabricate.",
          "Una fuente que falta es una tarea de investigación, no una razón para inventar."
        ]
      ],
      [
        [
          "A source belongs in every row of an evidence map just because it mentions the topic.",
          "Una fuente corresponde a todas las filas de un mapa de evidencia solo porque menciona el tema."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Match each piece of evidence to the specific reason it supports.",
          "Relaciona cada evidencia con la razón concreta que respalda."
        ]
      ]
    ],
    "prompt": [
      "Which reason needs stronger support, and why?",
      "¿Qué razón necesita más respaldo y por qué?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can name a source and explain how it supports one argument.",
      "Puedo nombrar una fuente y explicar cómo respalda un argumento."
    ],
    "practice": [
      "Name one source and explain why its evidence fits a particular argument.",
      "Nombra una fuente y explica por qué sus pruebas respaldan un argumento específico."
    ],
    "next": "u6-sound-reasoning"
  },
  "u6-sound-reasoning": {
    "num": "6.8",
    "qs": [
      [
        [
          "What is wrong with “Attendance rose after a new poster appeared, so the poster caused the rise”?",
          "¿Qué falla en «La asistencia aumentó después de un cartel nuevo, así que el cartel causó el aumento»?"
        ],
        [
          [
            "Attendance can never be measured.",
            "The sequence alone does not rule out other causes.",
            "The poster is necessarily irrelevant."
          ],
          [
            "La asistencia nunca se puede medir.",
            "La secuencia por sí sola no descarta otras causas.",
            "El cartel es necesariamente irrelevante."
          ]
        ],
        1,
        [
          "Causation requires more support than a sequence in time.",
          "La causalidad exige más apoyo que una secuencia temporal."
        ]
      ],
      [
        [
          "Considering other explanations can strengthen a claim about cause and effect.",
          "Considerar otras explicaciones puede fortalecer una afirmación sobre causa y efecto."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Test competing explanations before naming a cause.",
          "Examina otras explicaciones antes de señalar una causa."
        ]
      ]
    ],
    "prompt": [
      "What assumption did you examine in your reasoning?",
      "¿Qué suposición examinaste en tu razonamiento?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain to a partner where an argument breaks down.",
      "Puedo explicarle a un compañero dónde falla un argumento."
    ],
    "practice": [
      "Name the flaw in a spoken argument and explain which link is missing.",
      "Señala la falla de un argumento oral y explica qué conexión falta."
    ],
    "next": "u6-fallacies-ads"
  },
  "u6-fallacies-ads": {
    "num": "6.9",
    "qs": [
      [
        [
          "What can the rising music establish?",
          "¿Qué puede establecer la música que va subiendo de volumen?"
        ],
        [
          [
            "The drink caused the win.",
            "The race feels dramatic.",
            "The product is safe."
          ],
          [
            "La bebida causó la victoria.",
            "La carrera se siente emocionante.",
            "El producto es seguro."
          ]
        ],
        1,
        [
          "Music creates a mood. It cannot isolate the effect of a drink.",
          "La música crea un ambiente. No permite aislar el efecto de una bebida."
        ]
      ],
      [
        [
          "What would best support the headphones’ focus claim?",
          "¿Qué respaldaría mejor la promesa de concentración de los audífonos?"
        ],
        [
          [
            "A clearer view of the lab",
            "A more confident voice",
            "A fair comparison of the same task with and without them"
          ],
          [
            "Una vista más clara del laboratorio",
            "Una voz más segura",
            "Una comparación justa de la misma tarea con y sin ellos"
          ]
        ],
        2,
        [
          "Compare performance under similar conditions. Clothing alone tells us little about the test.",
          "Compara el desempeño en condiciones similares. La ropa por sí sola dice poco sobre la prueba."
        ]
      ]
    ],
    "prompt": [
      "Compare the finish-line music with the lab coat. Which influenced you more, and what would you check first?",
      "Compara la música de la meta con la bata de laboratorio. ¿Qué influyó más en ti y qué verificarías primero?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can explain how a sound or a speaker shapes my trust in a claim.",
      "Puedo explicar cómo un sonido o la persona que habla influye en mi confianza en una afirmación."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. The music makes me feel ___, but I still need ___ to believe the claim.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. La música me hace sentir ___, pero aún necesito ___ para creer la afirmación."
    ],
    "next": "u6-ad-social-pressure",
    "cases": [
      1,
      2
    ]
  },
  "u6-persuasive-slides": {
    "num": "6.12",
    "qs": [
      [
        [
          "Which slide revision best supports a persuasive argument?",
          "¿Qué revisión de diapositiva apoya mejor un argumento persuasivo?"
        ],
        [
          [
            "Add a decorative picture and shrink the evidence.",
            "Remove the source credit to make more room.",
            "Keep a focused claim, readable relevant evidence and an accurate source credit."
          ],
          [
            "Añade una imagen decorativa y reduce el tamaño de la evidencia.",
            "Elimina el crédito de la fuente para tener más espacio.",
            "Conserva una afirmación concreta, evidencia legible y pertinente y un crédito preciso."
          ]
        ],
        2,
        [
          "The audience can follow and evaluate the evidence.",
          "El público puede seguir y evaluar la evidencia."
        ]
      ],
      [
        [
          "A full paragraph on every slide always makes the main claim easier to remember.",
          "Un párrafo completo en cada diapositiva siempre facilita recordar la idea principal."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Use one clear idea and explain it aloud.",
          "Usa una idea clara y explícala en voz alta."
        ]
      ]
    ],
    "prompt": [
      "What did you remove or emphasize on your slide, and why?",
      "¿Qué quitaste o destacaste en tu diapositiva y por qué?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can present my claim and evidence without reading the slide.",
      "Puedo presentar mi postura y mis pruebas sin leer la diapositiva."
    ],
    "practice": [
      "Use one slide to explain a claim and its evidence without reading the slide.",
      "Usa una diapositiva para explicar una afirmación y sus pruebas sin leerla."
    ],
    "next": "u6-counterargument"
  },
  "u6-counterargument": {
    "num": "6.13",
    "qs": [
      [
        [
          "Which response best addresses the objection that a proposal costs too much?",
          "¿Qué respuesta aborda mejor la objeción de que una propuesta cuesta demasiado?"
        ],
        [
          [
            "Acknowledge the cost, examine reliable cost estimates and discuss a feasible alternative.",
            "Say opponents do not care about the problem.",
            "Repeat the benefits without addressing cost."
          ],
          [
            "Reconoce el costo, examina estimaciones confiables y comenta una alternativa viable.",
            "Di que quienes se oponen no se preocupan por el problema.",
            "Repite los beneficios sin abordar el costo."
          ]
        ],
        0,
        [
          "The response engages with the actual concern.",
          "La respuesta aborda la preocupación real."
        ]
      ],
      [
        [
          "Representing the opposing view as unfairly as possible builds credibility.",
          "Presentar la postura contraria de la forma más injusta posible da credibilidad."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "State the objection fairly before answering it.",
          "Expón la objeción de manera justa antes de responder."
        ]
      ]
    ],
    "prompt": [
      "What objection did you address and how?",
      "¿Qué objeción abordaste y cómo?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can state an opposing view fairly and respond with evidence.",
      "Puedo presentar con respeto una postura contraria y responder con pruebas."
    ],
    "practice": [
      "State the strongest opposing view fairly and respond with evidence.",
      "Expón con imparcialidad la postura contraria más sólida y responde con pruebas."
    ],
    "next": "u6-persuasive-closing"
  },
  "u6-persuasive-closing": {
    "num": "6.14",
    "qs": [
      [
        [
          "Which ending makes an action request most usable?",
          "¿Qué final hace más útil una petición de acción?"
        ],
        [
          [
            "Promise that the proposal will solve every problem.",
            "Ask the authorized committee to consider a defined proposal at a specified meeting.",
            "Ask everyone to care more without naming a step."
          ],
          [
            "Promete que la propuesta resolverá todos los problemas.",
            "Pide al comité autorizado considerar una propuesta definida en una reunión específica.",
            "Pide a todos preocuparse más sin nombrar un paso."
          ]
        ],
        1,
        [
          "A concrete request can be evaluated and acted on.",
          "Una petición concreta se puede evaluar y atender."
        ]
      ],
      [
        [
          "A deadline can make a call to action easier to follow.",
          "Una fecha límite puede facilitar seguir un llamado a la acción."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        0,
        [
          "Tell listeners what to do and when.",
          "Indica al público qué hacer y cuándo."
        ]
      ]
    ],
    "prompt": [
      "What can your listeners do after your speech?",
      "¿Qué puede hacer el público después de tu discurso?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can deliver a closing that asks listeners to take a specific action.",
      "Puedo presentar un cierre que invite al público a realizar una acción concreta."
    ],
    "practice": [
      "Deliver a closing that tells listeners one specific action they can take.",
      "Presenta un cierre que indique al público una acción concreta que puede realizar."
    ],
    "next": "u6-persuasive-rehearsal"
  },
  "u6-persuasive-rehearsal": {
    "num": "6.15",
    "qs": [
      [
        [
          "What is the best response to a partner who cannot identify the source of your statistic?",
          "¿Cuál es la mejor respuesta a un compañero que no identifica la fuente de tu estadística?"
        ],
        [
          [
            "Remove the citation and say the number more confidently.",
            "Add unrelated information to make the speech longer.",
            "Check the source and practice a clear oral citation with the statistic."
          ],
          [
            "Elimina la cita y di la cifra con más confianza.",
            "Añade información sin relación para alargar el discurso.",
            "Comprueba la fuente y practica una cita oral clara junto con la estadística."
          ]
        ],
        2,
        [
          "The revision addresses the precise comprehension problem.",
          "La revisión aborda el problema concreto de comprensión."
        ]
      ],
      [
        [
          "After a rehearsal, changing every part at once is the clearest way to test one suggestion.",
          "Después de ensayar, cambiar todo a la vez es la forma más clara de comprobar una sugerencia."
        ],
        [
          [
            "True",
            "False"
          ],
          [
            "Verdadero",
            "Falso"
          ]
        ],
        1,
        [
          "Try one change and compare the next attempt.",
          "Prueba un cambio y compara el siguiente intento."
        ]
      ]
    ],
    "prompt": [
      "What did you revise after feedback and what changed for listeners?",
      "¿Qué revisaste después de recibir comentarios y qué cambió para el público?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can ask which argument needs work and rehearse it again.",
      "Puedo preguntar qué argumento debo mejorar y volver a ensayarlo."
    ],
    "practice": [
      "Ask which argument was least convincing, listen and rehearse a stronger version.",
      "Pregunta qué argumento convenció menos, escucha y ensaya una versión más sólida."
    ],
    "next": ""
  },
  "u6-ad-social-pressure": {
    "num": "6.10",
    "qs": [
      [
        [
          "Everyone on the court wears the shoes. What does that show?",
          "Todos en la cancha llevan esos tenis. ¿Qué demuestra eso?"
        ],
        [
          [
            "The group wears them.",
            "They prevent injuries.",
            "They fit every foot."
          ],
          [
            "El grupo los usa.",
            "Evitan lesiones.",
            "Le quedan bien a todo el mundo."
          ]
        ],
        0,
        [
          "Seeing a group wear a shoe tells us nothing about injury rates or fit.",
          "Ver a un grupo usar unos tenis no revela las tasas de lesiones ni cómo le quedan a cada persona."
        ]
      ],
      [
        [
          "Which response challenges the tablet ad’s two choices?",
          "¿Qué respuesta cuestiona las dos opciones del anuncio de la tableta?"
        ],
        [
          [
            "The tablet looks expensive.",
            "I organize paper notes and review them with a friend.",
            "The sunlight looks nice."
          ],
          [
            "La tableta parece cara.",
            "Organizo mis apuntes en papel y los repaso con un amigo.",
            "La luz del sol se ve bonita."
          ]
        ],
        1,
        [
          "A student can succeed with paper. That possibility breaks the forced choice.",
          "Se puede tener éxito con papel. Esa posibilidad rompe la falsa elección."
        ]
      ]
    ],
    "prompt": [
      "Which ad made it harder to disagree? Quote or describe a moment and give a fairer version of its claim.",
      "¿Con qué anuncio fue más difícil estar en desacuerdo? Cita o describe un momento y plantea una afirmación más justa."
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can name a missing choice and make a fairer comparison aloud.",
      "Puedo nombrar una opción omitida y hacer una comparación más justa en voz alta."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. The ad assumes ___. Another option would be ___ because ___.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. El anuncio da por hecho que ___. Otra opción sería ___ porque ___."
    ],
    "next": "u6-ad-ethical-persuasion",
    "cases": [
      3,
      4
    ]
  },
  "u6-ad-ethical-persuasion": {
    "num": "6.11",
    "qs": [
      [
        [
          "What should you ask about “nine out of ten”?",
          "¿Qué debes preguntar sobre “nueve de cada diez”?"
        ],
        [
          [
            "Who designed the logo?",
            "Who was asked and what was the question?",
            "Which bar is teal?"
          ],
          [
            "¿Quién diseñó el logotipo?",
            "¿A quiénes se les preguntó y cuál fue la pregunta?",
            "¿Qué barra es verde azulada?"
          ]
        ],
        1,
        [
          "The sample and wording determine what the result can support.",
          "La muestra y la pregunta determinan qué se puede concluir."
        ]
      ],
      [
        [
          "Which bottle pitch matches what we see?",
          "¿Qué propuesta sobre la botella coincide con lo que vemos?"
        ],
        [
          [
            "The cap lights up as a reminder.",
            "It guarantees perfect health.",
            "It will last forever."
          ],
          [
            "La tapa se ilumina como recordatorio.",
            "Garantiza una salud perfecta.",
            "Durará para siempre."
          ]
        ],
        0,
        [
          "A visible reminder supports a feature claim. It cannot prove a lifetime guarantee.",
          "Un recordatorio visible demuestra una función. No prueba que dure toda la vida."
        ]
      ]
    ],
    "prompt": [
      "Write your revised bottle pitch. What did the study app ad teach you about a promise you should avoid?",
      "Escribe tu nueva propuesta para la botella. ¿Qué te enseñó el anuncio de la aplicación sobre una promesa que debes evitar?"
    ],
    "prior": [],
    "studio": false,
    "speak": [
      "I can deliver an honest pitch and explain one promise I changed.",
      "Puedo presentar una propuesta honesta y explicar una promesa que cambié."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. Our evidence shows ___ for ___. It does not tell us ___.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. Las pruebas muestran ___ para ___. No nos dicen ___."
    ],
    "next": "u6-persuasive-slides",
    "cases": [
      5,
      6
    ]
  }
};
const memory={}, key=id=>'lesson79:'+id+(id==='u6-fallacies-ads'?':pair':'');
function read(id){
 try{return JSON.parse(localStorage.getItem(key(id))||'null')||memory[id]||{a:[],text:''}}catch{return memory[id]||{a:[],text:''}}
}
function save(id,s){
 memory[id]=s;
 try{localStorage.setItem(key(id),JSON.stringify(s));return true}catch{return false}
}
function valid(s){return /\p{L}/u.test(s)&&!s.includes('___')}
function total(s){return [0,1].filter(i=>Number.isInteger(s.a[i])).length}
function read14(id){if((id!=='u1-transactional-communication'&&id!=='u1-communication-barriers'&&id!=='u1-speech-anxiety'&&id!=='u1-delivery-fundamentals'&&id!=='u1-speaking-way'&&id!=='u1-ethical-communication'&&id!=='u1-keyword-rehearsal'&&id!=='u2-audience-analysis'&&id!=='u2-apa-references'&&id!=='u2-oral-citations')||!w.SLBuild?.preview)return {};try{return JSON.parse(localStorage.getItem('voice-v2:'+id)||'{}')||{}}catch{return {}}}
function earned(id){
 if(read14(id).done)return true;
 const prior=catalog[id]?.prior;
 return !!read(id).code||!!(prior?.length&&prior.every(cid=>w.SLCardChecks?.rec(id,cid)));
}
function status(id){
 const v14=read14(id);
 if(id==='u1-keyword-rehearsal'&&w.SLBuild?.preview&&!earned(id)){try{const r=JSON.parse(localStorage.getItem('keywords110-v1')||'{}'),a=[r.a,r.b].filter(x=>x!=null);if(a.length)return {state:'partial',answered:a.length,n:2,right:Number(r.a===1)+Number(r.b===2),where:'1.10'}}catch{}}
 if(id==='u2-audience-analysis'&&w.SLBuild?.preview&&!earned(id)){try{const r=JSON.parse(localStorage.getItem('audience21-v1')||'{}'),a=[r.first1,r.first2].filter(x=>x!=null);if(a.length)return {state:'partial',answered:a.length,n:2,right:Number(r.first1===0)+Number(r.first2===2),where:'2.1'}}catch{}}
 if(id==='u2-apa-references'&&w.SLBuild?.preview&&!earned(id)){try{const r=JSON.parse(localStorage.getItem('apa27-v1')||'{}'),a=[r.a,r.b].filter(x=>x!=null);if(a.length)return {state:'partial',answered:a.length,n:2,right:Number(r.a===0)+Number(r.b===1),where:'2.7'}}catch{}}
 if(id==='u2-oral-citations'&&w.SLBuild?.preview&&!earned(id)){try{const r=JSON.parse(localStorage.getItem('oralcite28-v1')||'{}'),a=[r.a,r.b].filter(x=>x!=null);if(a.length)return {state:'partial',answered:a.length,n:2,right:Number(r.a===0)+Number(r.b===2),where:'2.8'}}catch{}}
 if(v14.done&&v14.score)return {state:'complete',answered:2,n:2,right:v14.score.filter(a=>a[0]).length,where:id==='u1-keyword-rehearsal'?'1.10':id==='u2-audience-analysis'?'2.1':id==='u2-apa-references'?'2.7':id==='u2-oral-citations'?'2.8':id==='u1-ethical-communication'?'1.9':id==='u1-speaking-way'?'1.8':id==='u1-delivery-fundamentals'?'1.7':id==='u1-speech-anxiety'?'1.6':id==='u1-communication-barriers'?'1.5':'1.4'};
 if((id==='u1-speech-anxiety'||id==='u1-delivery-fundamentals'||id==='u1-speaking-way'||id==='u1-ethical-communication')&&w.SLBuild?.preview&&!earned(id)){try{const work=JSON.parse(localStorage.getItem(id==='u1-ethical-communication'?'ethics19-v1':id==='u1-speaking-way'?'pvlegs18-v1':id==='u1-delivery-fundamentals'?'delivery17-v1':'confidence16-v1')||'{}'),attempts=[work.a,work.b].filter(n=>n!=null).length;if(attempts)return {state:'partial',answered:attempts,n:2,right:id==='u1-speaking-way'?Number(work.a===1)+Number(work.b===2):Number(work.a===2)+Number(work.b===0),where:id==='u1-ethical-communication'?'1.9':id==='u1-speaking-way'?'1.8':id==='u1-delivery-fundamentals'?'1.7':'1.6'}}catch{}}
 const s=read(id),c=catalog[id],num=c?.num||'1.3';
 return {state:s.code?'complete':earned(id)?'honored':total(s)?'partial':'todo',answered:total(s),n:2,right:s.right||0,where:num};
}
// Unit 6 code prefixes belong to the lesson, not its place in the list. Renumbering a lesson never changes its code.
const codeIds={'u6-understanding-persuasion':'M6L03','u6-ethos-pathos-logos':'M6L04','u6-debatable-question':'M6L05','u6-claim-arguments':'M6L06','u6-evidence-map':'M6L07','u6-sound-reasoning':'M6L08','u6-fallacies-ads':'M6L09','u6-persuasive-slides':'M6L12','u6-counterargument':'M6L13','u6-persuasive-closing':'M6L14','u6-persuasive-rehearsal':'M6L15','u6-ad-social-pressure':'M6L10','u6-ad-ethical-persuasion':'M6L11'};
const journalQuestions={"2.2":{"en":"What feedback helps a speaker improve?","es":"¿Qué retroalimentación ayuda a mejorar a un orador?"},"2.9":{"en":"How can a thesis guide the audience through a speech?","es":"¿Cómo puede una tesis orientar al público durante un discurso?"},"2.10":{"en":"Why do you need different notes for planning and speaking?","es":"¿Por qué necesitas notas distintas para preparar y exponer?"},"2.11":{"en":"What makes evidence useful to a listener?","es":"¿Qué hace útil la evidencia para el público?"}};
function m2Check(s,questions){
 const peers=[];
 for(const [i,v] of (s.journal||[]).entries()){
  const kind=i===0?'question':'response';
  const result=w.SLWriting.check(v,{kind,peers,prompts:questions,hints:questions});
  if(!result.ok)return {i,kind,reason:result.reason};
  peers.push(v);
 }
 return peers.length===4?null:{i:0,kind:'question',reason:'blank'};
}
function generate(c,s){
 if(journalQuestions[c.num]&&(!s.journalReady||!w.SLWriting||m2Check(s,[])))return false;
 if(total(s)!==2||!valid(s.text)||c.cases&&(!s.tried||!c.cases.every(n=>s.cases?.[n])))return false;
 const [m,n]=c.num.split('.');
 s.right=c.qs.filter((q,i)=>q[2]===s.a[i]).length;
 const fast=(s.fast||[]).filter(Boolean).length;
 const own=Object.keys(codeIds).find(id=>catalog[id]===c);
 s.code=w.SLCardChecks.code(own?codeIds[own]:'M'+m+'L'+n.padStart(2,'0'),{n:2,answered:2,right:s.right,fast,flag:fast===2});
 return true;
}
const caseBuild=encodeURIComponent(w.SLBuild.build?.commit||'paired-1');
const activeFrames=new WeakMap();
w.addEventListener('message',event=>{
 const m=event.data;
 if(event.origin!==w.location.origin||m?.type!=='ad-case'||!event.source)return;
 const update=activeFrames.get(event.source);
 if(update)update(m);
});
function mountCase(card,nav,lesson,id,s,cid,es,t){
 const frame=document.createElement('iframe'),hint=document.createElement('p'),next=nav.querySelector('.lr-next');
 const back=nav.querySelector('.lr-back');
 if(back)back.textContent=cid===lesson.cases[0]?t('← Example','← Ejemplo'):t('← Previous case','← Caso anterior');
 const title=card.querySelector('h2')?.textContent||t('Investigate','Investiga');
 frame.title=t('Case ','Caso ')+cid+' · '+title;
 frame.style.cssText='display:block;width:100%;border:0;height:640px;border-radius:14px;background:transparent';
 frame.src='ad-detective.html?v='+caseBuild+'&inline='+cid+'&lang='+(es?'es':'en')+'#/case/'+cid;
 hint.setAttribute('role','status');
 hint.textContent=t('Loading your case…','Cargando tu caso…');
 card.removeAttribute('aria-labelledby');frame.id='lr-h';card.replaceChildren(frame,hint);
 const lock=blocked=>{if(next){
   next.disabled=blocked;next.classList.toggle('is-locked',blocked);
   next.setAttribute('aria-disabled',String(blocked));
   w.SLLearn?.cmGateSync?.();
 }};
 lock(!s.code&&!s.cases?.[cid]);
 const labels=es?['Lee la introducción','Mira el anuncio y marca que lo viste','Marca y compara tres momentos','Completa el análisis','Escribe una evaluación de al menos 15 palabras']:['Read the brief','Watch the ad and mark it watched','Tag and compare three moments','Complete the analysis','Write an evaluation of at least 15 words'];
 let previousStep;
 const update=m=>{
   if(!frame.isConnected||m.id!==cid)return;
   if(previousStep!=null && previousStep!==m.step)w.requestAnimationFrame(()=>{
     if(!frame.isConnected)return;
     const header=document.querySelector('header');
     const inset=header&&['sticky','fixed'].includes(w.getComputedStyle(header).position)?header.getBoundingClientRect().bottom:0;
     w.scrollTo({top:Math.max(0,w.scrollY+frame.getBoundingClientRect().top-inset-12),behavior:'instant'});
   });
   previousStep=m.step;
   const done=m.missing===-1;
   if(done&&!s.cases?.[cid]){s.cases=s.cases||{};s.cases[cid]=true;save(id,s)}
   const ready=s.cases?.[cid]||s.code;
   lock(!ready);
   hint.textContent=(ready?t('✓ Case complete.','✓ Caso completo.'):labels[m.missing])+(!m.saved?t(' Your notebook could not be saved.',' No se pudo guardar el cuaderno.'):'');
   if(next){next.removeAttribute('aria-label');next.textContent=cid===lesson.cases[0]?t('Next case →','Siguiente caso →'):t('Compare the ads →','Compara los anuncios →');}
 };
 activeFrames.set(frame.contentWindow,update);
 frame.onload=()=>{
   const doc=frame.contentDocument,content=doc?.getElementById('app');
   if(!content||!doc.body.classList.contains('inlineAd')){
     frame.hidden=true;
     hint.textContent=t('The case did not load. Your saved notes are still here. ','No se cargó el caso. Tus notas siguen guardadas. ');
     const retry=document.createElement('button');retry.type='button';retry.className='btn';
     retry.textContent=t('Reload case','Volver a cargar el caso');
     retry.onclick=()=>{const url=new URL(frame.src);url.searchParams.set('retry',Date.now());hint.textContent=t('Loading…','Cargando…');frame.hidden=false;frame.src=url.href};
     hint.append(retry);return;
   }
   const fit=()=>{frame.style.height=Math.ceil(content.getBoundingClientRect().height+16)+'px'};
   fit();new ResizeObserver(fit).observe(content);
 };
}

// Each pair uses one transferable decision before the two independent investigations.
// Optional term illustration registry. Keyed by stable lesson and term IDs, not language or order.
const vocabArt={
  "u6-fallacies-ads": {
    "term-1": [
      "pathos",
      "Imani shares a personal story with a classmate.",
      "Imani comparte una historia personal con un compañero."
    ],
    "term-2": [
      "ethos",
      "Maya listens to a mechanic demonstrate a bicycle repair.",
      "Maya escucha a un mecánico que demuestra cómo reparar una bicicleta."
    ],
    "term-3": [
      "logos",
      "Mateo studies charts and compares information.",
      "Mateo estudia gráficas y compara información."
    ],
    "term-5": [
      "questionable-authority",
      "Jordan considers a social media recommendation.",
      "Jordan considera una recomendación en redes sociales."
    ]
  },
  "u6-ad-social-pressure": {
    "term-1": [
      "bandwagon",
      "Jordan watches students join a school club.",
      "Jordan observa a estudiantes inscribirse en un club escolar."
    ],
    "term-2": [
      "false-dilemma",
      "Mateo considers options at a school club fair.",
      "Mateo considera opciones en una feria de clubes escolares."
    ],
    "term-3": [
      "misleading-claim",
      "Imani compares notebooks beneath a sign that says 50% off, with select items in smaller print.",
      "Imani compara cuadernos bajo un letrero de 50 % de descuento que dice artículos seleccionados en letra pequeña."
    ],
    "term-4": [
      "fear-appeal",
      "Maya reads a lock your bike poster depicting bicycle theft.",
      "Maya lee un cartel que dice asegura tu bicicleta y muestra un robo de bicicleta."
    ]
  },
  "u6-ad-ethical-persuasion": {
    "term-1": [
      "sample",
      "Maya collects survey responses from a small group.",
      "Maya recoge respuestas de una encuesta de un grupo pequeño."
    ],
    "term-2": [
      "qualified-claim",
      "Imani reviews survey responses in the library.",
      "Imani revisa respuestas de una encuesta en la biblioteca."
    ],
    "term-3": [
      "statistics-problem",
      "Jordan compares two charts at a desk.",
      "Jordan compara dos gráficas en un escritorio."
    ],
    "term-4": [
      "honest-claim",
      "Mateo checks a posted notice at the library.",
      "Mateo consulta un aviso en la biblioteca."
    ]
  }
};
function teachingPair(first,t){
 if(first===1)return {
   examples:[t('A violin plays as donated books fill an empty shelf.','Suena un violín mientras los libros donados llenan un estante vacío.'),t('A librarian knows which books students borrow most.','Una bibliotecaria sabe qué libros piden más los estudiantes.')],
   cast:['Imani','Mateo'], lines:[t('That music makes me want to help. Will my $10 really buy two books?','Esa música me da ganas de ayudar. ¿De verdad se pueden comprar dos libros con mis 10 dólares?'),t('The librarian says students love these books. What would show us the cost?','La bibliotecaria dice que a los estudiantes les encantan estos libros. ¿Cómo averiguamos cuánto cuestan?')],
   title:t('What would prove the price?','¿Cómo comprobarías el precio?'),
   options:[t('A clip of students cheering','Un video de los estudiantes aplaudiendo'),t('A receipt for two books at $5 each','Un recibo de dos libros a 5 dólares cada uno')],best:1,
   feedback:t('The cheering shows excitement. The receipt gives a price you can check.','Los aplausos muestran entusiasmo. El recibo indica un precio que puedes comprobar.'),
   model:'Imani', comparison:t('The music made me root for the runner. The lab coat made me trust the speaker. I’d want a fair test of both products.','La música me hizo animar a la corredora. La bata me hizo confiar en el presentador. Quisiera una prueba justa de ambos productos.'),
   speak:t('Use one moment from each ad. Explain how the music and the speaker affected your trust. What would you check before believing either claim?','Usa un momento de cada anuncio. Explica cómo influyeron la música y el presentador en tu confianza. ¿Qué comprobarías antes de creer cada afirmación?'),
   start:t('When I heard ___, I felt ___. When I saw ___, I thought ___. I’d check ___.','Cuando escuché ___, sentí ___. Cuando vi ___, pensé ___. Comprobaría ___.'),
   ask:t('Which detail made you want more evidence?','¿Qué detalle te hizo pedir más pruebas?'),
   journal:t('The ___ influenced me more because ___. I would check ___.','Me influyó más ___ porque ___. Comprobaría ___.')
 };
 if(first===3)return {
   examples:[t('“Everyone on the team wears these shoes. You should too.”','“Todo el equipo usa estos tenis. Tú también deberías usarlos”.'),t('“Buy this tablet or fail your classes.”','“Compra esta tableta o reprobarás tus clases”.')],
   cast:['Jordan','Maya'],lines:[t('“Everyone uses this planner. Buy it or miss your deadlines.” Do I really need one?','“Todos usan esta agenda. Cómprala o se te pasarán las fechas de entrega”. ¿De verdad necesito una?'),t('I see why it’s popular. Are those really your only choices?','Entiendo por qué es popular. ¿De verdad solo tienes esas dos opciones?')],
   title:t('Which reply adds a missing option?','¿Qué respuesta añade otra opción?'),
   options:[t('I use a free calendar to track deadlines.','Uso un calendario gratuito para recordar las fechas de entrega.'),t('My friends use the planner too.','Mis amigos también usan la agenda.')],best:0,
   feedback:t('A free calendar is another way to meet deadlines. Counting more users still leaves out other ways to plan.','Un calendario gratuito también sirve para cumplir los plazos. Contar más usuarios sigue dejando fuera otras formas de organizarse.'),
   model:'Maya',comparison:t('The crowd makes me want to fit in. The tablet ad makes me worry about failing. I could organize my notes on paper.','La multitud me hace querer encajar. El anuncio de la tableta me hace temer reprobar. Podría organizar mis apuntes en papel.'),
   speak:t('Explain how the sneaker crowd puts pressure on you. Then challenge the tablet ad by naming a missing option and giving a fairer pitch.','Explica cómo te presiona la multitud del anuncio de tenis. Luego menciona una opción que omite el anuncio de la tableta y presenta una versión más justa.'),
   start:t('The crowd suggests ___. The tablet ad leaves out ___. A fairer claim is ___.','La multitud sugiere ___. El anuncio de la tableta omite ___. Una afirmación más justa sería ___.'),
   ask:t('Which alternative sounded realistic?','¿Qué alternativa te pareció realista?'),
   journal:t('I felt pressure when ___. A fairer way to say it is ___.','Sentí presión cuando ___. Una forma más justa de decirlo sería ___.')
 };
 return {
   examples:[t('The ten volunteers who answered a survey make up its sample.','La muestra de una encuesta son los diez voluntarios que respondieron.'),t('“Nine of the ten volunteers liked the app” limits the claim to the people surveyed.','“A nueve de los diez voluntarios les gustó la aplicación” limita la afirmación a las personas encuestadas.')],
   cast:['Maya','Imani'],lines:[t('Nine out of ten volunteers liked our study group. Can we say 90% of students learned more?','A nueve de diez voluntarios les gustó el grupo de estudio. ¿Podemos decir que el 90 % de los estudiantes aprendió más?'),t('Let’s check who answered and what we actually asked.','Veamos quién respondió y qué preguntamos en realidad.')],
   title:t('Which claim fits the survey?','¿Qué afirmación concuerda con la encuesta?'),
   options:[t('90% of all students learned more.','El 90 % de todos los estudiantes aprendió más.'),t('Nine of the ten volunteers liked the group.','A nueve de los diez voluntarios les gustó el grupo.')],best:1,
   feedback:t('We measured the opinions of ten volunteers. We would need a learning measure to claim students learned more. Check where a graph’s scale starts, too.','Medimos las opiniones de diez voluntarios. Para decir que aprendieron más, tendríamos que medir el aprendizaje. Revisa también dónde empieza la escala de la gráfica.'),
   model:'Mateo',comparison:t('Downloads tell me how popular the app is. The bottle’s glowing cap shows a feature I can demonstrate. Neither tells me how much my health or grades will improve.','Las descargas indican la popularidad de la aplicación. Puedo mostrar cómo se ilumina la tapa. Ninguno de esos datos indica cuánto mejorarán mi salud o mis notas.'),
   speak:t('Deliver your revised bottle ad. Name one promise you changed and explain how a statistic from the study app helped you make that decision.','Presenta tu anuncio revisado de la botella. Menciona una promesa que cambiaste y explica cómo una cifra de la aplicación de estudio te ayudó a decidir.'),
   start:t('Try this bottle for ___. I changed ___ because the app’s numbers only showed ___.','Prueba esta botella para ___. Cambié ___ porque las cifras de la aplicación solo demostraban ___.'),
   ask:t('Which promise could a buyer verify?','¿Qué promesa podría comprobar un comprador?'),
   journal:t('My revised pitch is “___.” The app taught me to avoid promising ___ because ___.','Mi nuevo anuncio dice “___”. La aplicación me enseñó a evitar prometer ___ porque ___.')
 };
}
function showNotes(panel,number,lang,title,practice=false){
 const frame=document.createElement('iframe');
 frame.className='adNotes';frame.title=title;
 frame.onload=()=>{
   const area=frame.contentDocument?.getElementById('app');
   if(!area)return;
   const fit=()=>{frame.style.height=Math.ceil(area.getBoundingClientRect().height+3)+'px'};
   fit();new ResizeObserver(fit).observe(area);
 };
 frame.src='ad-detective.html?v='+caseBuild+'&evidence='+number+(practice?'&practice=1':'')+'&lang='+lang+'#/excerpt';
 panel.append(frame);
}

function render(root,L,o,i,cards,finish){
 const id=L.id,c=catalog[id],s=read(id),es=+(o.lang==='es'),t=(a,b)=>es?b:a;
 const pair=c.cases&&teachingPair(c.cases[0],t);
 const box=root.querySelector('.lr-lesson');if(!box)return;
 const end=i===cards.length,n=cards.length+1+(+c.studio),step=i+1+(+c.studio);
 box.classList.add('lesson79');
 const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
 const add=(p,tag,text,cls)=>p.appendChild(el(tag,text,cls));
 function button(p,text,action,primary=false){
  const b=add(p,'button',text,'btn'+(primary?' primary':''));b.type='button';b.onclick=action;return b;
 }
 const nav=box.querySelector('.lr-nav'),stage=box.querySelector('.lr-stage'),card=stage.querySelector('article');
 const top=el('div','','top79'),meter=add(top,'progress');meter.max=n;meter.value=step;meter.setAttribute('aria-label',t('Lesson progress','Progreso'));
 add(top,'p',c.num+' · '+t('Step ','Paso ')+step+' / '+n,'step79');
 const objectives=add(top,'details');add(objectives,'summary',t('View objectives','Ver objetivos'));
 add(objectives,'p',L.objectives.learn[o.lang]);add(objectives,'p',c.speak[es]);
 if(c.cases){
   const nb=add(top,'a',t('My Ad Detective notebook ↗','Mi cuaderno de Ad Detective ↗'));
   nb.href='ad-detective.html?v='+caseBuild+'&from=lesson&pair='+c.cases[0]+'&lang='+o.lang+'#/notebook';nb.target='_blank';nb.rel='noopener';
 }
 const assigned=box.querySelector('.lr-assigned');
 if(assigned){let d=add(top,'details');add(d,'summary',t('Assigned reading','Lectura asignada'));d.append(assigned.cloneNode(true))}
 if(c.cases && i>0){
   top.classList.add('adTools');
   // The navigation wraps at laptop widths. Measure it after the lesson moves focus.
   box.addEventListener('focusin',event=>{
     if(event.target.id!=='lr-h')return;
     w.requestAnimationFrame(()=>{
       if(!top.isConnected || document.activeElement!==event.target)return;
       const header=document.querySelector('header');
       const inset=header && ['sticky','fixed'].includes(w.getComputedStyle(header).position)
         ? Math.max(0,header.getBoundingClientRect().bottom) : 0;
       const y=top.getBoundingClientRect().top;
       if(y<inset+12 || y>w.innerHeight/2)
         w.scrollTo({top:Math.max(0,w.scrollY+y-inset-12),behavior:'instant'});
     });
   },{once:true});
   top.querySelector('.step79').textContent=c.num+' · Ad Detective · '+t('Step ','Paso ')+step+'/'+n;
   objectives.querySelector('summary').textContent=t('Objectives','Objetivos');
   objectives.querySelectorAll('p').forEach((p,k)=>{
     const label=el('strong',k?t('Speaking goal','Meta oral'):t('Learning goal','Meta de aprendizaje'));
     p.prepend(label);
   });
   const nb=top.querySelector('a');
   nb.setAttribute('aria-label',nb.textContent);
   nb.textContent=t('My notebook ↗','Mi cuaderno ↗');
 }
 stage.before(top);
 if(!end){
  delete s.atEnd;save(id,s);
  const next=nav.querySelector('.lr-next');
  if(next)next.textContent=t('Continue →','Continuar →');
  if(id==='u1-keyword-rehearsal'&&cards[i].id==='c11')w.SLWordPractice?.extraDeck(card,id,o.lang);
  if(c.cases&&cards[i].id==='c02'){
    card.querySelector('#lr-h').textContent=t('Words you’ll use','Palabras que usarás');
    const cue=card.querySelector('.lr-flashcue'),deck=card.querySelector('.lr-flashes');
    if(cue)cue.textContent=t('Say what each term means. Flip the card to check, then flip it back to try again.','Di qué significa cada término. Voltea la tarjeta para comprobarlo y vuelve a voltearla para practicar.');
    if(deck){
      const terms=cards[i].terms.map(key=>L.vocabulary.find(v=>v.id===key));
      const extras=[...deck.querySelectorAll('.lr-flashback')].map(body=>
        [...body.children].filter(child=>!child.matches('.lr-def,.lr-ex,.lr-flashbacktitle,.slWp')));
      deck.replaceChildren();deck.className='adDeck';
      terms.forEach((v,j)=>{
        const slot=add(deck,'div','','adSlot'),flip=add(slot,'button','','adFlip');
        flip.type='button';
        const term=v.term[o.lang],other=es?'en':'es';
        const front=add(flip,'span','','adFace adFront'),back=add(flip,'span','','adFace adBack');
        const art=vocabArt[id]?.[v.id];
        if(art){
          flip.classList.add('adIllustrated');
          const picture=add(front,'span','','adPicture'),img=add(picture,'img');
          img.alt=t(art[1],art[2]);img.width=640;img.height=427;img.decoding='async';
          img.onerror=()=>{picture.hidden=true;flip.classList.remove('adIllustrated')};
          img.src='media/vocabulary/'+art[0]+'.webp?v='+caseBuild;
        }else{
          add(front,'span',t('Term ','Término ')+(j+1)+' / '+terms.length,'adTag');
        }
        const center=add(front,'span','','adCenter');
        add(center,'span',term,'adTerm');
        add(center,'span',v.term[other],'adOther').lang=other;
        add(front,'span',t('↻  Flip card','↻  Voltear tarjeta'),'adTurn');
        add(back,'span',term,'adTag');
        add(back,'span',v.def[o.lang],'adMeaning');
        const model=w.SLWordPractice?.get(id,v.id);
        if(model)w.SLWordPractice.append(back,model,o.lang);
        else{
        const example=add(back,'span','','adUsage');
        add(example,'strong',t('Example','Ejemplo'));
        add(example,'span',v.example?.[o.lang]||pair.examples[j]);
        }
        add(back,'span',t('↻  Flip back','↻  Volver al término'),'adTurn');
        // Keep both faces in the grid for stable height, but expose only one to readers.
        function show(answer){
          flip.setAttribute('aria-expanded',String(answer));
          front.setAttribute('aria-hidden',String(answer));
          back.setAttribute('aria-hidden',String(!answer));
        }
        show(false);
        if(art)w.SL79.bookmark?.(slot,art[0],null,v);
        flip.onclick=()=>show(flip.getAttribute('aria-expanded')!=='true');
        // Keep pronunciation and word coaching controls outside the flip button.
        if(extras[j]?.length){
          const help=add(slot,'details','','adHelp');
          add(help,'summary',t('Word help · ','Ayuda · ')+term);
          help.append(...extras[j]);
        }
      });
    }
  }
  if(c.cases&&cards[i].id==='c03'){
    const h=card.querySelector('#lr-h');
    card.replaceChildren(h);h.textContent=pair.title;
    pair.cast.forEach((name,j)=>{
      const row=add(card,'div','','adLine'),img=add(row,'img');
      img.src='media/conversations/portraits/'+name.toLowerCase()+'.webp';img.alt='';
      const p=add(row,'div');add(p,'strong',name);add(p,'p',pair.lines[j]);
    });
    const choices=add(card,'div','','adOptions'),reply=add(card,'p','','adFeedback');
    reply.setAttribute('role','status');
    const choose=j=>{
      [...choices.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));
      reply.textContent=(j===pair.best?t('Exactly. ','Exacto. '):t('Try again. ','Inténtalo de nuevo. '))+pair.feedback;
    };
    pair.options.forEach((line,j)=>button(choices,line,()=>{choose(j);s.modelChoice=j;save(id,s)}));
    if([0,1].includes(s.modelChoice))choose(s.modelChoice);
    return;
  }
  if(c.cases && cards[i].type==='takeaways'){
   const review=[
     ['emotional-hook',t('Emotional appeal','Apelación emocional'),t('Rise Again','Levántate otra vez'),
      t('The music swells as the runner crosses the finish line. What makes you want to cheer for her?','La música sube cuando la corredora cruza la meta. ¿Qué te hace querer animarla?'),
      t('The music makes her comeback feel powerful. We still don’t know how she would have run with water instead.','La música hace que su regreso sea emocionante. Aún no sabemos cómo habría corrido si hubiera tomado agua.')],
     ['expert-endorsement',t('Credibility','Credibilidad'),t('Ask the Expert','Pregúntale al experto'),
      t('The speaker wears a lab coat. How could you tell if the headphones actually help students focus?','El presentador lleva bata de laboratorio. ¿Cómo comprobarías si los audífonos ayudan a concentrarse?'),
      t('I’d compare how well students do the same task with and without the headphones under similar conditions.','Compararía el desempeño de los estudiantes en la misma tarea con y sin audífonos en condiciones similares.')],
     ['bandwagon-sneakers',t('Bandwagon','Presión de grupo'),t('Don’t Get Left Behind','No te quedes atrás'),
      t('Everyone on the court seems to wear the same sneakers. What does that tell you about the shoes?','Todos en la cancha parecen usar los mismos tenis. ¿Qué te dice eso sobre los tenis?'),
      t('They look popular. I’d still try them on to see if they fit me.','Parecen populares. Aun así, me los probaría para ver si me quedan bien.')],
     ['false-choice',t('False dilemma','Falso dilema'),t('Choose Your Future','Elige tu futuro'),
      t('The ad suggests you need this tablet to succeed. What other study options did it leave out?','El anuncio sugiere que necesitas esta tableta para tener éxito. ¿Qué otras formas de estudiar omitió?'),
      t('I could organize my notes in a paper notebook or use a school computer.','Podría organizar mis apuntes en un cuaderno o usar una computadora de la escuela.')],
     ['misleading-statistics',t('Misleading statistics','Estadísticas engañosas'),t('The Numbers Speak','Los números hablan'),
      t('The app promises “40% higher.” Which numbers would you ask to see?','La aplicación promete “un 40 % más”. ¿Qué cifras pedirías ver?'),
      t('I’d ask for both groups’ actual scores and how many students were in each group.','Pediría las puntuaciones reales de los dos grupos y el número de estudiantes en cada uno.')],
     ['ethical-advertising',t('Ethical persuasion','Persuasión ética'),t('The Last Bottle You’ll Ever Need','La última botella que necesitarás'),
      t('How could you sell this bottle with a promise a buyer can test?','¿Cómo venderías esta botella con una promesa que el comprador pueda comprobar?'),
      t('“Pack a cold drink before school. This bottle keeps it cold for 12 hours.”','“Lleva una bebida fría a la escuela. Esta botella la mantiene fría durante 12 horas”.')]
   ];
   const links=[...card.querySelectorAll('a')],h=card.querySelector('#lr-h');
   card.replaceChildren(h);
   card.classList.add('adReview');
   h.textContent=t('Compare your evidence','Compara tus pruebas');
   add(card,'p',t('Pick one detail from each ad. What can each detail actually prove?','Elige un detalle de cada anuncio. ¿Qué demuestra realmente cada detalle?'));
   const grid=add(card,'div','','adPair');
   for(const number of c.cases){
     const [src,skill,name,question,model]=review[number-1];
     const panel=add(grid,'section'),img=add(panel,'img');
     img.alt='';img.src='media/ad-detective/'+src+'.webp';
     add(panel,'small',t('Case ','Caso ')+number);
     add(panel,'h3',name);
     showNotes(panel,number,o.lang,t('My evidence · ','Mis pruebas · ')+name);
     add(panel,'p',t('Which detail did you notice? What does it support, and what would you still check?','¿Qué detalle notaste? ¿Qué respalda y qué comprobarías todavía?'));
     const help=add(panel,'details');add(help,'summary',t('Sentence starter (optional)','Inicio de oración (opcional)'));add(help,'p',t('I noticed ___. It supports ___ because ___. I would check ___.','Noté ___. Respalda ___ porque ___. Comprobaría ___.'));
   }
   const model=add(card,'div','','adLine'),portrait=add(model,'img');
   portrait.alt='';portrait.src='media/conversations/portraits/'+pair.model.toLowerCase()+'.webp';
   const speech=add(model,'div');add(speech,'strong',pair.model+t(' · Practice comparison',' · Comparación de práctica'));add(speech,'p',t('A library flyer lists opening hours. A club poster says everyone is joining. I can check the library hours; for the club, I would ask what activities it offers. Now compare your own two ads.','Un folleto de la biblioteca muestra su horario. Un cartel de un club dice que todos se inscriben. Puedo comprobar el horario; para el club, preguntaría qué actividades ofrece. Ahora compara tus dos anuncios.'));
   if(links.length){
     const more=add(card,'details','','adTheory');
     add(more,'summary',t('Explore the theory (optional)','Explora la teoría (opcional)'));
     for(const link of links)add(more,'div').append(link);
   }
   if(next)next.textContent=t('Try it aloud →','Pruébalo en voz alta →');
   return;
  }
  if(c.cases&&['c04','c05'].includes(cards[i].id)){
   mountCase(card,nav,c,id,s,c.cases[Number(cards[i].id==='c05')],es,t);
   return;
  }
  if(cards[i].type==='practice'){
   if(c.cases){
     const h=card.querySelector('#lr-h');card.replaceChildren(h);
     h.textContent=t('Try it aloud','Pruébalo en voz alta');
     add(card,'p',pair.speak);
     if(c.num==='6.11')showNotes(card,6,o.lang,t('My revised bottle pitch','Mi anuncio revisado'),true);
     const starter=add(card,'details','','adHelp');
     add(starter,'summary',t('Need a starter?','¿Cómo empiezo?'));add(starter,'p',pair.start);
     add(card,'p',t('Ask a partner or check for yourself. ','Pregúntale a un compañero o evalúa tu presentación. ')+pair.ask);
     if(next)next.textContent=t('Quick Check →','Comprobación →');
   }
   const prompt=add(card,'section','','practice79');
   if(w.SLBuild?.preview){
    const score=add(prompt,'details','','score18');
    const title=t('Speech score · Mark and rehearse my words (optional)','Partitura del discurso · Marcar y ensayar mis palabras (opcional)');
    add(score,'summary',title).style.cursor='pointer';
    score.ontoggle=()=>{
      if(!score.open||score.querySelector('iframe'))return;
      const frame=add(score,'iframe','');
      frame.title=title;frame.style.cssText='display:block;width:100%;height:min(75vh,740px);border:0';
      frame.src='lesson18.html?'+new URLSearchParams({rehearse:id,lang:o.lang,dark:document.documentElement.dataset.theme==='dark'?'1':'0'});
    };
   }
   if(!c.cases)add(prompt,'strong',t('Try it aloud','Pruébalo en voz alta'));
   add(prompt,'p',c.cases?t('Practice with a partner, on your own, or use your speaking alternative. Nothing is recorded. Mark your practice complete when you finish.','Practica con un compañero, por tu cuenta o usa tu alternativa de expresión oral. No se graba nada. Marca la práctica como completada cuando termines.'):c.practice[es]);
   const b=button(prompt,t('I practiced or used my alternative','Practiqué o usé mi alternativa'),()=>{
    s.tried=true;save(id,s);b.setAttribute('aria-pressed','true');b.textContent=t('✓ Practice complete','✓ Práctica completa');if(next){next.disabled=false;next.classList.remove("is-locked");w.SLLearn.cmGateSync?.()};
   });
   if(s.tried||s.code){b.setAttribute('aria-pressed','true');b.textContent=t('✓ Practice complete','✓ Práctica completa')}
   else if(next){next.disabled=true;next.classList.add("is-locked")}
  }
  w.SLGuidedLab?.(card,id,cards,i,o.lang,s,()=>save(id,s),earned(id));
  return;
 }
 s.atEnd=true;save(id,s);
 card.className='lr-card final79';card.replaceChildren();
 const title=add(card,'h2',t('Quick Check and reflection','Comprobación y reflexión'),'lr-h2');title.id='lr-h';title.tabIndex=-1;
 add(card,'p',journalQuestions[c.num]?t('Answer both questions, then share and write three responses. Your score does not reduce practice credit.','Responde las dos preguntas. Después comparte y escribe tres respuestas. Tu puntuación no reduce el crédito por practicar.'):t('Answer both questions and write a short reflection. Submit your code and reflection in Canvas for full practice credit, even if you miss both questions.','Responde las dos preguntas y escribe una reflexión breve. Entrega el código y la reflexión en Canvas para recibir todo el crédito de práctica aunque falles ambas preguntas.'));
 if(!s.code&&earned(id)){add(card,'p',t('Your earlier completion still counts. You can use this version for practice.','Tu trabajo anterior sigue contando. Puedes usar esta versión para practicar.'));
  const prior=w.SLCardChecks.summary(id,c.prior);
  const priorCode=w.SLCardChecks.code(id,prior);
  add(card,'code',priorCode,'prior79');
  button(card,t('Copy earlier code','Copiar código anterior'),async()=>{try{await navigator.clipboard.writeText(priorCode)}catch{prompt(t('Copy this code','Copia este código'),priorCode)}});
 }
 if(w.SLGuidedLab?.(card,id,cards,i,o.lang,s,()=>save(id,s),earned(id)))return;
 if(c.cases&&!s.code){
   const missing=c.cases.findIndex(n=>!s.cases?.[n]);
   if(missing>=0||!s.tried){
     const target=missing>=0?['c04','c05'][missing]:'c07';
     const label=missing>=0?t('Finish case ','Termina el caso ')+c.cases[missing]:t('Complete speaking practice','Completa la práctica oral');
     button(card,label,()=>{},true).dataset.lrGo=String(cards.findIndex(x=>x.id===target));
     return;
   }
 }
 const area=add(card,'div');
 function paint(focus){
  area.replaceChildren();
  for(const [idx,[prompt,opts,best,why]] of c.qs.entries()){
   if(idx>total(s))break;
   const group=add(area,'fieldset'),label=add(group,'legend',(idx+1)+'. '+prompt[es]),chosen=s.a[idx],start=Date.now();
   opts[es].forEach((str,j)=>{
    let b=button(group,str,()=>{
     if(s.a[idx]!=null)return;
     s.a[idx]=j;s.fast=s.fast||[];s.fast[idx]=Date.now()-start<Math.max(4000,Math.min(20000,(prompt[es]+' '+opts[es].join(' ')).split(/\s+/).length*1000/6));
     save(id,s);paint(idx);
    });
    b.disabled=chosen!=null;
    if(chosen===j)b.classList.add('chosen79');
    if(chosen!=null&&j===best)b.textContent='✓ '+t('Correct answer','Respuesta correcta')+' · '+str;
   });
   if(chosen!=null){
    let f=add(group,'p',(best===chosen?t('Correct. ','Correcto. '):t('Review this idea. ','Repasa esta idea. '))+why[es],'why79');f.tabIndex=-1;
    if(focus===idx)f.focus()
   }
  }
  if(total(s)!==2)return;
  if(c.cases){
    title.textContent=t('Reflect on your learning','Reflexiona sobre lo aprendido');
    const banner=add(area,'div','','adLine'),duke=add(banner,'img');
    duke.src='media/companion/duke-portrait-640.webp';duke.alt='Duke';
    const message=add(banner,'div');
    add(message,'strong',t('Quick Check complete!','¡Comprobación completa!'));
    add(message,'p',t('You answered both questions. Now use your evidence to reflect.','Respondiste las dos preguntas. Ahora reflexiona con tus pruebas.'));
  }
  if(c.cases)add(area,'small',t('JOURNAL · ','DIARIO · ')+c.num);
  if(journalQuestions[c.num]){
    const eq=journalQuestions[c.num];
    const solo=!!s.independent;
    add(area,'h3',t('Share and reflect','Comparte y reflexiona'));
    add(area,'p',t(eq.en,eq.es));
    button(area,solo?t('Work with a partner','Trabajar en pareja'):t('Working on your own?','¿Trabajas por tu cuenta?'),()=>{s[solo?'soloDraft':'pairDraft']=s.journal;s.independent=!solo;s.journal=s[solo?'pairDraft':'soloDraft']||['','','',''];s.journalReady=false;save(id,s);paint()});
    add(area,'p',solo?t('Say your answer with an example. Take the listener’s role and ask yourself a follow-up. Check your example and answer again.','Responde en voz alta con un ejemplo. Adopta el papel de oyente y hazte otra pregunta. Revisa tu ejemplo y responde de nuevo.'):t('A answers with an example. B asks which detail makes it clearer. A explains. Switch roles and ask your own question. Leave out names.','A responde con un ejemplo. B pregunta qué detalle lo aclara. A explica. Cambien de papel y hagan su propia pregunta. Omitan los nombres.'));
    add(area,'p',t('Write in any language. Use your own words.','Escribe en cualquier idioma. Usa tus propias palabras.'));
    const prompts=[t('What follow-up question did you ask?','¿Qué pregunta de seguimiento hiciste?'),solo?t('What did you notice when you checked your example?','¿Qué notaste al revisar tu ejemplo?'):t('What did you learn from your partner?','¿Qué aprendiste de tu pareja?'),t('How did your thinking change or stay the same? Why?','¿Cómo cambió o se mantuvo tu opinión? ¿Por qué?'),t(eq.en,eq.es)];
    const starts=[t('Which detail…?','¿Qué detalle…?'),t('I noticed…','Noté que…'),t('At first I thought…','Al principio pensaba…'),t('My example shows…','Mi ejemplo muestra…')];
    if(!s.journal){s.journal=['','','',''];s.previousJournal=s.text||''}
    if(s.previousJournal)add(area,'p',t('Earlier writing · ','Texto anterior · ')+s.previousJournal);
    const fields=prompts.map((p,i)=>{
      const lab=add(area,'label',p);lab.htmlFor='m2answer'+i;
      const a=add(area,'textarea');a.id=lab.htmlFor;a.rows=2;a.value=s.journal[i];a.dir='auto';a.placeholder=starts[i];a.style.width='100%';return a;
    });
    const state=add(area,'p');state.role='status';
    const notify=add(area,'p');notify.role='status';
    const submit=button(area,t('Get my Canvas code','Obtener mi código de Canvas'),()=>{
      if(!generate(c,s))return;save(id,s);finish();paint('done');
    },true);
    submit.hidden=!!s.code;
    const refresh=()=>{
      const gap=w.SLWriting?m2Check(s,prompts.concat(starts)):{i:0};
      s.journalReady=!gap;submit.disabled=!!gap;
      s.text=[solo?t('Independent','Individual'):t('Partner','En pareja'),...prompts.map((p,i)=>p+'\n'+s.journal[i])].join('\n\n');
      state.textContent=gap?(gap.reason?prompts[gap.i]+' '+w.SLWriting.message(gap.reason,!!es,gap.kind):t('Reload to restore writing checks.','Vuelve a cargar la página para revisar tu texto.')):'';
      notify.textContent=save(id,s)?'':t('Saving failed. Copy or download now.','No se guardó. Copia o descarga ahora.');
    };
    fields.forEach((a,i)=>a.oninput=()=>{s.journal[i]=a.value;refresh()});refresh();
    const work=()=>[c.num,s.journalReady&&s.code?'':t('DRAFT','BORRADOR'),s.code||'',s.text,s.previousJournal||''].filter(Boolean).join('\n\n');
    button(area,t('Copy work','Copiar trabajo'),async()=>{try{await navigator.clipboard.writeText(work());state.textContent=t('Copied','Copiado')}catch{const box=add(area,'textarea');box.value=work();box.readOnly=true;box.setAttribute('aria-label',t('Copy work','Copiar trabajo'));box.select()}});
    button(area,t('Download','Descargar'),()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([work()],{type:'text/plain;charset=utf-8'}));a.download='Speaking-Lab-'+c.num+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
    if(s.code){
      const result=add(area,'section','','result79');result.tabIndex=-1;
      add(result,'code',s.code);add(result,'p',t('Paste your completed work and code into Canvas → Modules → Speaking Lab. Select Submit Assignment.','Pega tu trabajo completo y el código en Canvas → Módulos → Speaking Lab. Selecciona Entregar tarea.'));
      button(result,t('Review this lesson','Repasar esta lección'),()=>{}).dataset.lrGo='0';
      add(result,'a',t('My Modules →','Mis módulos →'),'btn primary').href='#/m1beta';
      if(focus==='done')result.focus();
    }
    return;
  }
  const label=add(area,'label',c.prompt[es]);label.htmlFor='journal79';
  add(area,'p',t('Write one or two sentences in your own words.','Escribe una o dos oraciones con tus propias palabras.'));
  if(c.cases){
    const hint=add(area,'details','','adHelp');
    add(hint,'summary',t('Need a sentence starter?','¿Necesitas ayuda para empezar?'));
    add(hint,'p',pair.journal);
  }
  const field=add(area,'textarea');field.id='journal79';field.value=s.text;field.rows=4;field.maxLength=2000;
  const notice=add(area,'small');notice.role='status';
  const note=()=>{notice.textContent=save(id,s)?t('Saved on this device. Clear your writing after submitting on a shared computer.','Se guardó en este dispositivo. Borra tu texto después de entregarlo si compartes el equipo.'):t('Saving unavailable. Copy your work before leaving.','No se pudo guardar. Copia tu trabajo antes de salir.')};note();
  const show=button(area,t('Get my Canvas code','Obtener mi código de Canvas'),()=>{
    if(!generate(c,s))return;save(id,s);finish();paint('done');
  },true);
  show.disabled=!valid(s.text);show.hidden=!!s.code;
  const result=add(area,'section','','result79');result.tabIndex=-1;
  field.oninput=()=>{s.text=field.value;note();show.disabled=!valid(s.text);for(const b of result.querySelectorAll('[data-text]'))b.disabled=show.disabled};
  if(!s.code)return;
  add(result,'h3',t('✓ Lesson complete','✓ Lección completada'));
  if(c.cases)add(result,'h3','Canvas · '+c.num);
  if(c.cases)add(result,'p',t('Submit your code and reflection in Canvas for full practice credit at any score.','Entrega tu código y tu reflexión en Canvas para recibir todo el crédito de práctica con cualquier puntuación.'));
  add(result,'p',t('Both answers count. Paste your code and reflection in Canvas → Modules → Speaking Lab → assignment ','Ambas respuestas cuentan. Pega el código y la reflexión en Canvas → Módulos → Speaking Lab → tarea ')+c.num+'.'+(c.cases?t(' Then select Submit Assignment.',' Después selecciona Entregar tarea.') :''));
  add(result,'code',s.code);
  const copy=async value=>{try{await navigator.clipboard.writeText(value);notice.textContent=t('Copied.','Se copió.')}catch{const f=add(result,'textarea');f.readOnly=true;f.value=value;f.setAttribute('aria-label',t('Copy this text','Copia este texto'));f.select()}};
  button(result,t('Copy code and reflection','Copiar código y reflexión'),()=>copy(s.code+'\n\n'+s.text.trim()),true).dataset.text='';
  button(result,t('Copy code','Copiar código'),()=>copy(s.code));
  button(result,t('Copy reflection','Copiar reflexión'),()=>copy(s.text.trim())).dataset.text='';
  button(result,t('Clear my reflection','Borrar mi reflexión'),()=>{if(confirm(t('Erase this draft on this device? Your code stays saved.','¿Borrar este texto en este dispositivo? Conservarás el código.'))){field.value='';field.oninput()}});
  field.oninput();
  const review=button(result,t('Review this lesson','Repasar esta lección'),()=>{});review.dataset.lrGo='0';
  const link=add(result,'a',c.next?t('Continue to next lesson →','Continuar a la siguiente lección →'):t('My Modules →','Mis módulos →'),'btn primary');
  if(c.cases&&catalog[c.next])link.textContent=t('Continue to ','Continuar a ')+catalog[c.next].num+' →';
  link.href=c.next==='u6-understanding-persuasion'?'why-speak-now.html?lang='+(es?'es':'en'):c.next?'#/concept/'+c.next:'#/m1beta';
  if(focus==='done')result.focus();
 }
 paint();
 if(o.endExtra||o.recap||o.lsEnd){const extra=add(card,"details");add(extra,"summary",t("Optional review and SkillScore","Repaso opcional y SkillScore"));extra.insertAdjacentHTML("beforeend",(o.recap||"")+(o.lsEnd||"")+(o.endExtra||""))}
}
w.SL79={vocabArt,catalog,earned,read,save,valid,generate,render,status};
})(window);

if(window.SL79){const sheet=document.createElement('style');sheet.textContent="#sl2 .lesson79{display:flex!important;flex-direction:column;max-width:902px!important;width:100%;min-width:0;margin:12px auto 32px;color:var(--app-text);font-size:17px;line-height:1.55;overflow-wrap:anywhere}\n#sl2 .lesson79>:is(.lr-progress,.lr-head,.stu-mapbox,.stu-objectives,.lr-resume,.lr-return,.d1-gatehint),#sl2 .lesson79 .stu-cardtag,#sl2 .lesson79 .stu-tag,#sl2 .lesson79 [hidden]{display:none!important}\n#sl2 .lesson79:has(>.cover78:not([hidden]))>:not(.cover78){display:none!important}\n#sl2 .lesson79>.cover78{order:-10}\n#sl2 .lesson79>.return78{align-self:flex-start;order:-5}\n#sl2 .lesson79>.top79{order:-4;padding:0 8px 14px}\n#sl2 .lesson79>.lr-stage{order:-3;min-width:0;width:100%}\n#sl2 .lesson79>.lr-nav{order:-2;display:flex;justify-content:space-between;gap:12px}\n#sl2 .lesson79 .lr-card{padding:clamp(16px,4vw,40px);border:1px solid var(--app-border,#a09ab84d);border-radius:24px;min-height:0;margin:0;box-shadow:0 6px 24px #27155109}\n#sl2 .lesson79 .lr-card #lr-h{font-size:clamp(24px,3.2vw,36px);letter-spacing:-.025em;line-height:1.15;margin:0 0 18px}\n#sl2 .lesson79 .top79 progress{display:block;width:100%;height:9px;accent-color:#7451dc}\n#sl2 .lesson79 .step79{font-weight:750;font-size:15px;margin:10px 0 5px}\n#sl2 .lesson79 .top79 details{margin:4px 0;padding:2px 0}\n#sl2 .lesson79 .top79 summary{cursor:pointer;font-weight:650;font-size:15px}\n#sl2 .lesson79 .final79 :is(fieldset,.result79),#sl2 .lesson79 .practice79{padding:18px;margin:22px 0 12px;border:1px solid #897abb88;border-radius:16px;min-width:0;background:#8872cf0d}\n#sl2 .lesson79 .final79 :is(label,legend){font-size:19px;font-weight:700;display:block;max-width:100%;padding:0}\n#sl2 .lesson79 .final79 textarea{padding:14px;color:inherit;background:transparent;border-radius:12px;border:1px solid #9387b7;width:100%;box-sizing:border-box;font:inherit}\n#sl2 .lesson79 .final79 :is(small,code){display:block;margin:8px 0 16px;color:inherit;white-space:normal}\n#sl2 .lesson79 .final79 code{font-weight:bold;font-size:17px}\n#sl2 .lesson79 .btn{min-height:44px;white-space:normal;overflow-wrap:anywhere;height:auto;border-radius:12px;padding:10px 16px}\n#sl2 .lesson79 .final79 .btn{margin:5px 6px 5px 0}\n#sl2 .lesson79 .final79 fieldset .btn{display:block;width:100%;text-align:left;opacity:1;justify-content:flex-start}\n#sl2 .lesson79 .final79 fieldset .chosen79,#sl2 .practice79 button[aria-pressed=true]{outline:2px solid #9172f5;background:#8567dd22;color:inherit}\n#sl2 .lesson79 .final79 .why79{border-inline-start:4px solid #9172f5;padding:8px 14px}\n#sl2 .lesson79 .btn:disabled{cursor:default}\n@media(max-width:560px){#sl2 .lesson79 .final79 fieldset{padding:10px}#sl2 .lesson79 .lr-nav .btn{padding:9px 6px;min-width:0}#sl2 .lesson79 .result79 .btn{width:100%}}\n#sl2 .lesson79 .final79 fieldset{border:none;box-shadow:inset 0 0 0 1px #897abb88;min-inline-size:0}\n#sl2 .lesson79 .final79 fieldset legend{float:left;width:100%;box-sizing:border-box;margin-bottom:12px;line-height:1.38;white-space:normal}\n#sl2 .lesson79 .final79 fieldset legend+button{clear:both}\n";sheet.textContent+=`
#sl2 .lesson79 .adDeck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,282px),1fr));gap:18px;margin:20px 0;--fcInk:#211944;--fcSoft:#594e7b;--fcAccent:#5435b9;--fcPaper:#fff;--fcTint:#f2efff;--fcLine:#d4caf7}
[data-theme=dark] #sl2 .lesson79 .adDeck{--fcInk:#fcfaff;--fcSoft:#d2cbea;--fcAccent:#c9bcff;--fcPaper:#252238;--fcTint:#312b4b;--fcLine:#665893}
#sl2 .lesson79 .adSlot{display:grid;grid-template-rows:1fr auto;min-width:0;perspective:1100px}
#sl2 .lesson79 button.adFlip{font:inherit;letter-spacing:normal;display:grid;grid-template-columns:minmax(0,1fr);border:0;box-shadow:none;background:transparent;padding:0;margin:0;width:100%;height:auto;min-height:240px;white-space:normal;cursor:pointer;transform-style:preserve-3d;transition:transform .38s ease;border-radius:20px;color:var(--fcInk);text-transform:none}
#sl2 .lesson79 button.adFlip[aria-expanded=true]{transform:rotateY(180deg)}
#sl2 .lesson79 button.adFlip:focus-visible{outline:3px solid #dd8400;outline-offset:4px}
#sl2 .lesson79 .adFlip .adFace{grid-area:1/1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:14px;padding:20px;box-sizing:border-box;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:20px;border:1px solid var(--fcLine);background:linear-gradient(150deg,var(--fcTint),var(--fcPaper));box-shadow:0 5px 14px #3525740c;text-align:center;line-height:1.4;overflow-wrap:anywhere}
#sl2 .lesson79 .adFlip:hover .adFace{border-color:var(--fcAccent)}
#sl2 .lesson79 .adFlip .adBack{transform:rotateY(180deg);background:var(--fcPaper);text-align:left;align-items:stretch}
#sl2 .lesson79 .adFlip .adTag{color:var(--fcAccent);font-size:13px;font-weight:750;letter-spacing:.065em;text-transform:uppercase}
#sl2 .lesson79 .adFlip .adTerm{display:block;font-size:clamp(25px,2.3vw,32px);font-weight:750;letter-spacing:-.035em;line-height:1.15}
#sl2 .lesson79 .adFlip .adOther{display:block;font-size:17px;margin-top:8px;color:var(--fcSoft)}
#sl2 .lesson79 .adFlip .adTurn{align-self:center;font-size:15px;font-weight:700}
#sl2 .lesson79 .adFlip .adMeaning{font-size:18px;font-weight:600}
#sl2 .lesson79 .adFlip .adUsage{border-radius:12px;background:var(--fcTint);padding:12px 14px;font-size:16px;font-weight:400}
#sl2 .lesson79 .adUsage strong{display:block;margin-bottom:3px;color:var(--fcAccent)}
@media(prefers-reduced-motion:reduce){#sl2 .lesson79 button.adFlip{transition:none}}
#sl2 .lesson79 .adLine{display:flex;align-items:flex-start;gap:15px;border-radius:16px;background:#8968db14;padding:16px;margin:16px 0}
#sl2 .lesson79 .adLine img{width:58px;height:58px;object-fit:cover;border-radius:50%;flex:none}
#sl2 .lesson79 .adLine p{margin:4px 0 0;font-size:17px;line-height:1.45}
#sl2 .lesson79 .adOptions{display:grid;gap:10px;margin:16px 0}
#sl2 .lesson79 .adOptions button{white-space:normal;text-align:left;justify-content:flex-start;height:auto;padding:14px 16px;font-size:17px;line-height:1.4}
#sl2 .lesson79 .adOptions button[aria-pressed=true]{background:#583bc6;color:#fff}
#sl2 .lesson79 .adFeedback:not(:empty){border-left:4px solid #7761ce;padding:12px}
#sl2 .lesson79 .adHelp{padding:12px 0}
#sl2 .lesson79 .adHelp summary{cursor:pointer;color:var(--adAccent,#5034b3);font-weight:650}
#sl2 .lesson79 .adNotes{display:block;width:100%;box-sizing:border-box;border:none;margin:6px 0 14px;height:125px}
#sl2 .lesson79:has(>.adTools) .lr-card #lr-h:after{display:none}
#sl2 .lesson79:has(>.adTools) .lr-nav{flex-wrap:wrap}
#sl2 .lesson79:has(>.adTools) .lr-nav button{white-space:normal;height:auto}
@media(max-width:550px){#sl2 .lesson79 .adDeck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,282px),1fr));gap:18px;margin:20px 0;--fcInk:#211944;--fcSoft:#594e7b;--fcAccent:#5435b9;--fcPaper:#fff;--fcTint:#f2efff;--fcLine:#d4caf7}
[data-theme=dark] #sl2 .lesson79 .adDeck{--fcInk:#fcfaff;--fcSoft:#d2cbea;--fcAccent:#c9bcff;--fcPaper:#252238;--fcTint:#312b4b;--fcLine:#665893}
#sl2 .lesson79 .adSlot{display:grid;grid-template-rows:1fr auto;min-width:0;perspective:1100px}
#sl2 .lesson79 button.adFlip{font:inherit;letter-spacing:normal;display:grid;grid-template-columns:minmax(0,1fr);border:0;box-shadow:none;background:transparent;padding:0;margin:0;width:100%;height:auto;min-height:240px;white-space:normal;cursor:pointer;transform-style:preserve-3d;transition:transform .38s ease;border-radius:20px;color:var(--fcInk);text-transform:none}
#sl2 .lesson79 button.adFlip[aria-expanded=true]{transform:rotateY(180deg)}
#sl2 .lesson79 button.adFlip:focus-visible{outline:3px solid #dd8400;outline-offset:4px}
#sl2 .lesson79 .adFlip .adFace{grid-area:1/1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:14px;padding:20px;box-sizing:border-box;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:20px;border:1px solid var(--fcLine);background:linear-gradient(150deg,var(--fcTint),var(--fcPaper));box-shadow:0 5px 14px #3525740c;text-align:center;line-height:1.4;overflow-wrap:anywhere}
#sl2 .lesson79 .adFlip:hover .adFace{border-color:var(--fcAccent)}
#sl2 .lesson79 .adFlip .adBack{transform:rotateY(180deg);background:var(--fcPaper);text-align:left;align-items:stretch}
#sl2 .lesson79 .adFlip .adTag{color:var(--fcAccent);font-size:13px;font-weight:750;letter-spacing:.065em;text-transform:uppercase}
#sl2 .lesson79 .adFlip .adTerm{display:block;font-size:clamp(25px,2.3vw,32px);font-weight:750;letter-spacing:-.035em;line-height:1.15}
#sl2 .lesson79 .adFlip .adOther{display:block;font-size:17px;margin-top:8px;color:var(--fcSoft)}
#sl2 .lesson79 .adFlip .adTurn{align-self:center;font-size:15px;font-weight:700}
#sl2 .lesson79 .adFlip .adMeaning{font-size:18px;font-weight:600}
#sl2 .lesson79 .adFlip .adUsage{border-radius:12px;background:var(--fcTint);padding:12px 14px;font-size:16px;font-weight:400}
#sl2 .lesson79 .adUsage strong{display:block;margin-bottom:3px;color:var(--fcAccent)}
@media(prefers-reduced-motion:reduce){#sl2 .lesson79 button.adFlip{transition:none}}
#sl2 .lesson79 .adLine{gap:9px;padding:12px}#sl2 .lesson79 .adLine img{width:40px;height:40px}}
#sl2 .lesson79>.adTools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 4px 14px}
#sl2 .adTools progress{flex:1 0 100%;appearance:none;border:none;border-radius:9px;background:#8774c429;overflow:hidden}
#sl2 .adTools progress::-webkit-progress-bar{background:transparent}
#sl2 .adTools progress::-webkit-progress-value{background:#694ada;border-radius:9px}
#sl2 .lesson79 .adTools .step79,#sl2 .adPair small{display:block;color:var(--adAccent,#5235b4);line-height:1.4;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin:0 auto 0 0}
#sl2 .adTools>details>summary,#sl2 .adTools>a{border:1px solid #9487c688;border-radius:12px;padding:7px 13px;font-size:15px;line-height:1.4;font-weight:650;text-decoration:none;color:var(--adAccent,#452c99);background:var(--app-surface,#fff)}
#sl2 .adTools>details[open]{flex-basis:100%;order:5}
#sl2 .adTools>details[open] summary{width:fit-content}
#sl2 .adTools details>p{padding:12px 16px;border-radius:14px;background:#f0eefc;color:#1b1933;margin:8px 0 0}
#sl2 .adTools details>p+p{background:#e1f3ee;color:#174a43}
#sl2 .adTools strong{display:block}
#sl2 .lesson79 .lr-card.adReview{padding:clamp(18px,3vw,32px)}
#sl2 .lesson79 .lr-card.adReview #lr-h:after{display:none}
#sl2 .adPair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:18px}
#sl2 .adPair section{display:flex;flex-direction:column;align-items:stretch;border:1px solid #9186bc52;border-radius:17px;overflow:hidden;padding:0 0 15px}
#sl2 .adPair img{width:100%;height:auto;aspect-ratio:3;object-fit:cover;margin:0 0 15px}
#sl2 .adPair section>:not(img){padding:0 17px}
#sl2 .adPair h3{margin:4px 0 8px;line-height:1.2;font-size:22px;color:inherit;letter-spacing:-.025em}
#sl2 .adPair p{font-size:17px;line-height:1.45;margin:0 0 14px}
#sl2 .adPair details{margin-top:auto}
#sl2 .adReview summary{font-size:15px;font-weight:650;cursor:pointer;color:var(--adAccent,#5034b3)}
#sl2 .adPair details p{margin:10px 0 0;padding:12px;background:#8973db18;border-radius:10px}
#sl2 .adReview .adTheory{margin:16px 0 0}
#sl2 .adTheory summary{color:inherit}
#sl2 .adTools>a:hover,#sl2 .adTools summary:hover,#sl2 .adReview summary:hover{text-decoration:underline}
[data-theme=dark] .lesson79{--adAccent:#c6baff}
[data-theme=dark] #sl2 .adTools details>p{background:#30294f;color:#efeaff}
[data-theme=dark] #sl2 .adTools details>p+p{background:#163b38;color:#cefff1}
@media(max-width:650px){#sl2 .adTools .step79{flex-basis:100%}}

/* Illustrated flash cards: real-world imagery, interface accents only. */
#sl2 .lesson79 .adFlip.adIllustrated .adFront{padding:0 0 18px;overflow:hidden;background:var(--fcPaper);gap:12px}
#sl2 .lesson79 .adIllustrated .adPicture{position:relative;display:block;width:100%;aspect-ratio:3/2;overflow:hidden;flex:none}
#sl2 .lesson79 .adIllustrated .adPicture img{display:block;width:100%;height:100%;object-fit:cover;object-position:center;margin:0;border-radius:0}
#sl2 .lesson79 .adIllustrated .adPicture::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,transparent 68%,var(--fcPaper) 100%)}
#sl2 .lesson79 .adIllustrated .adCenter{display:flex;flex-direction:column;justify-content:center;padding:0 16px;width:100%;box-sizing:border-box;flex:1;min-width:0}
#sl2 .lesson79 .adIllustrated .adTerm{font-size:clamp(22px,2.3vw,29px);line-height:1.15}
#sl2 .lesson79 .adIllustrated .adOther{font-size:16px;line-height:1.35;margin-top:6px}
#sl2 .lesson79 .adIllustrated .adTurn{padding:6px 15px}
`;document.head.append(sheet)}

// Six-module illustrated Vocabulary Vault. The lesson manifest, art and local bookmarks are shared.
(function(w){
 if(!w.SL79||!w.SL2)return;
 const {catalog,vocabArt}=w.SL79;
 const lang=()=>document.documentElement.lang.startsWith('es')?'es':'en';
 const tr=(a,b)=>lang()==='es'?b:a;
 const memory={}, key='vault119:';
 // Explicit equivalences keep distinct meanings with a shared translation separate.
 const sharedTerms={
  "respect": [
    "m1-1-respect-mateo",
    "m1-2-respect-maya"
  ],
  "paraphrase": [
    "m1-1-paraphrase-maya",
    "m1-9-paraphrase-maya",
    "m2-6-paraphrase-maya"
  ],
  "oralcitation": [
    "m1-1-oral-citation-mateo",
    "m2-8-oral-citation-maya",
    "m6-13-term-1-maya"
  ],
  "context": [
    "m1-3-context-maya",
    "m1-4-context-jordan",
    "m2-1-context-mateo",
    "m3-3-context-imani"
  ],
  "feedback": [
    "m1-4-feedback-mateo",
    "m2-2-feedback-imani",
    "m3-7-feedback-mateo"
  ],
  "rehearsal": [
    "m1-6-rehearsal-maya",
    "m3-7-rehearsal-imani"
  ],
  "attribution": [
    "m1-9-attribution-imani",
    "m2-8-attribution-jordan",
    "m3-5-attribution-imani",
    "m6-10-term-2-imani"
  ],
  "keyword": [
    "m1-10-keyword-jordan",
    "m2-5-keyword-mateo",
    "m5-5-term-1-mateo"
  ],
  "speakingoutline": [
    "m1-10-speaking-outline-imani",
    "m2-10-speaking-outline-jordan"
  ],
  "relevance": [
    "m2-4-relevance-jordan",
    "m2-5-relevance-jordan"
  ],
  "chronological": [
    "m2-9-chronological-imani",
    "m4-3-chronological-imani"
  ],
  "anecdote": [
    "m3-5-anecdote-mateo",
    "m5-1-term-2-jordan"
  ],
  "sequence": [
    "m3-5-sequence-jordan",
    "m4-2-sequence-imani"
  ],
  "revision": [
    "m3-7-revision-maya",
    "m6-13-term-2-mateo"
  ],
  "extemporaneous": [
    "m4-1-extemporaneous-mateo",
    "m5-5-term-2-jordan"
  ],
  "ethos": [
    "m6-2-ethos-imani",
    "ethos"
  ],
  "pathos": [
    "m6-2-pathos-maya",
    "pathos"
  ],
  "logos": [
    "m6-2-logos-mateo",
    "logos"
  ]
};
 const aliases=new Map();
 for(const group of Object.values(sharedTerms))for(const slug of group)aliases.set(slug,group);
 const primary=id=>aliases.get(id)?.[0]||id;
 function get(id){
   const group=aliases.get(id);
   if(!group)return readOne(id);
   // Keep every old lesson record intact. A new selection overrides the legacy values.
   const current=readOne('shared:'+group[0]);
   const prior=group.map(readOne);
   const levels=prior.map(x=>x.level).filter(Number.isInteger);
   return {saved:prior.some(x=>x.saved),level:levels.length?Math.min(...levels):0,...current};
 }
 function readOne(id){
   if(memory[id])return memory[id];
   try{return JSON.parse(localStorage.getItem(key+id))||{}}catch{return {}}
 }
 function update(id,fields){
   if(aliases.has(id))id='shared:'+primary(id);
   memory[id]={...readOne(id),...fields};
   try{localStorage.setItem(key+id,JSON.stringify(memory[id]))}
   catch{document.querySelectorAll('.vvNote').forEach(n=>n.textContent=tr('Changes last until reload.','Los cambios duran hasta que recargues la página.'))}
 }
 function el(parent,tag,text,cls){
   const n=document.createElement(tag);if(cls)n.className=cls;
   if(text)n.textContent=text;parent.append(n);return n;
 }
 function btn(p,label,action,cls){
   const n=el(p,'button',label,cls);n.type='button';n.onclick=action;return n;
 }
 function bookmark(parent,id,changed,v){
   if(v&&bySlug.get(id)?.hint&&showHints())el(parent,"span",hintLabel({...v,hint:bySlug.get(id).hint}),"vvClue");
   const b=btn(parent,'',()=>{update(id,{saved:!get(id).saved});paint();changed?.()},'vvSave');
   function paint(){
     const saved=!!get(id).saved;
     b.textContent=saved?tr('★ Saved','★ Guardada'):tr('☆ Save to Vault','☆ Guardar en el banco');
     b.setAttribute('aria-pressed',String(saved));
   }
   paint();
 }
 w.SL79.bookmark=bookmark;
 const openingExamples={"initiative":{"en":"I asked to rehearse before anyone assigned partners.","es":"Pedí ensayar antes de que formaran parejas."},"responsibility":{"en":"I brought the notes I promised.","es":"Traje los apuntes que prometí."},"respect":{"en":"I waited for Maya to finish her thought.","es":"Esperé a que Maya terminara su idea."},"accommodation":{"en":"A speaker uses a seated microphone.","es":"Una persona usa un micrófono mientras está sentada."},"academic-integrity":{"en":"I named the author of the idea I used.","es":"Mencioné al autor de la idea que usé."},"paraphrase":{"en":"The report says 12 bikes. I say the club fixed a dozen and credit the report.","es":"El informe dice 12 bicicletas. Digo que el club reparó una docena y cito el informe."},"oral-citation":{"en":"According to the Bike Club’s April report…","es":"Según el informe de abril del Club de Ciclismo…"},"deadline":{"en":"Submit the outline by Friday at noon.","es":"Entrega el esquema antes del mediodía del viernes."},"audience":{"en":"The students voting on the new lunch plan.","es":"Los estudiantes que votan sobre el plan del almuerzo."},"distraction":{"en":"A side conversation draws attention away from Jordan.","es":"Una conversación aparte desvía la atención de Jordan."},"symbol":{"en":"A ticket can stand for a first concert.","es":"Una entrada puede representar tu primer concierto."},"thought-reference":{"en":"When I hear “home,” I picture our kitchen.","es":"Cuando oigo «hogar», imagino nuestra cocina."},"referent":{"en":"The actual kitchen I mean when I say “our kitchen.”","es":"La cocina real a la que me refiero cuando digo «nuestra cocina»."},"convention":{"en":"Our team agreed that a raised hand means stop.","es":"El equipo acordó que levantar la mano significa parar."},"denotation":{"en":"A bulldog is a breed of dog.","es":"El bulldog es una raza de perro."},"connotation":{"en":"At Wyandotte, a bulldog can suggest school pride.","es":"En Wyandotte, un bulldog puede evocar orgullo escolar."},"context":{"en":"A whistle means something different at practice and at a concert.","es":"Un silbato significa algo distinto en un entrenamiento y en un concierto."},"signifier":{"en":"The letters D-O-G on a page.","es":"Las letras P-E-R-R-O en una página."},"signified":{"en":"The idea of a dog those letters bring to mind.","es":"La idea de un perro que evocan esas letras."},"symbolic-interactionism":{"en":"Through years of cheering together, the team makes a gesture mean unity.","es":"Tras años de animar juntos, el equipo da a un gesto el sentido de unión."},"sender":{"en":"Imani explains the plan.","es":"Imani explica el plan."},"receiver":{"en":"Jordan listens to the plan.","es":"Jordan escucha el plan."},"message":{"en":"“Let’s try a second lunch line.”","es":"«Probemos una segunda fila para el almuerzo»."},"channel":{"en":"Maya delivers her invitation in a voice message.","es":"Maya envía su invitación por mensaje de voz."},"encoding":{"en":"Mateo turns his idea into a sketch.","es":"Mateo convierte su idea en un dibujo."},"decoding":{"en":"Jordan reads the arrow as “turn left.”","es":"Jordan interpreta la flecha como «gira a la izquierda»."},"noise":{"en":"The bell covers the last word.","es":"El timbre tapa la última palabra."},"feedback":{"en":"A puzzled look makes Imani rephrase her point.","es":"Una mirada de confusión hace que Imani reformule su idea."},"worldview":{"en":"A student who bikes to school sees safe routes as a priority.","es":"Para quien va en bici a la escuela, las rutas seguras son una prioridad."},"clarification":{"en":"“By the door on our left or yours?”","es":"«¿Junto a la puerta a nuestra izquierda o a la tuya?»"},"semantic-noise":{"en":"“Pitch” makes me think of baseball during a lesson about voice.","es":"En una clase sobre la voz, «tono» me hace pensar en colores."},"physical-noise":{"en":"A fan drowns out the directions.","es":"Un ventilador impide oír las instrucciones."},"physiological-noise":{"en":"A headache makes it hard to focus.","es":"Un dolor de cabeza dificulta la concentración."},"psychological-noise":{"en":"I keep worrying about a test while my partner speaks.","es":"Sigo pensando en el examen mientras habla mi compañero."},"speech-anxiety":{"en":"My hands shake before I start.","es":"Me tiemblan las manos antes de empezar."},"rehearsal":{"en":"I say my opening twice to a friend.","es":"Practico el inicio dos veces con una amiga."},"strategy":{"en":"I take a slow breath before my first line.","es":"Respiro despacio antes de mi primera frase."},"vocal-delivery":{"en":"I stress “four” so the new meeting time is clear.","es":"Destaco «cuatro» para aclarar la nueva hora de la reunión."},"posture":{"en":"I sit upright with relaxed shoulders.","es":"Me siento con la espalda recta y los hombros relajados."},"eye-contact":{"en":"I look up from my notes to connect with listeners.","es":"Levanto la mirada de mis notas para conectar con el público."},"pace":{"en":"I slow down when I give the address.","es":"Hablo más despacio al dar la dirección."},"plagiarism":{"en":"I present someone else’s paragraph as my own.","es":"Presento el párrafo de otra persona como si fuera mío."},"attribution":{"en":"“The Bike Club reported that number in April.”","es":"«El Club de Ciclismo publicó esa cifra en abril»."},"disclosure":{"en":"“I used a spelling tool to check my outline.”","es":"«Usé un corrector ortográfico para revisar mi esquema»."},"keyword":{"en":"“Lunch” reminds me to tell the cafeteria story.","es":"«Almuerzo» me recuerda que debo contar la historia de la cafetería."},"speaking-outline":{"en":"My card says “wait → two lines → one week.”","es":"Mi tarjeta dice «espera → dos filas → una semana»."},"extemporaneous":{"en":"I rehearse the plan and explain it from brief notes.","es":"Ensayo el plan y lo explico con notas breves."},"topic":{"en":"Lunch lines at our school.","es":"Las filas del almuerzo en nuestra escuela."},"general-purpose":{"en":"I want to persuade.","es":"Quiero persuadir."},"specific-purpose":{"en":"I want the principal to try two lines for a week.","es":"Quiero que la dirección pruebe dos filas durante una semana."},"central-idea":{"en":"Two lunch lines could shorten the wait.","es":"Dos filas podrían reducir la espera."},"preview":{"en":"“First the wait, then our plan, then how we’ll test it.”","es":"«Primero la espera, luego el plan y después cómo lo probaremos»."},"main-point":{"en":"Students lose time to eat while they wait.","es":"Al esperar, los estudiantes pierden tiempo para comer."},"transition":{"en":"“Now that we know the problem, let’s look at a solution.”","es":"«Ahora que conocemos el problema, veamos una solución»."},"signpost":{"en":"“My second reason is…”","es":"«Mi segunda razón es…»"},"preparation-outline":{"en":"My planning document includes full claims, evidence and sources.","es":"Mi esquema de preparación incluye argumentos completos, pruebas y fuentes."}};
 const index={
 "u1-classroom-orientation": {
  "num": "1.1",
  "terms": {
   "initiative": [
    "m1-1-initiative-imani",
    "c18",
    true
   ],
   "responsibility": [
    "m1-1-responsibility-maya",
    "c18",
    true
   ],
   "respect": [
    "m1-1-respect-mateo",
    "c18",
    true
   ],
   "accommodation": [
    "m1-1-accommodation-jordan",
    "c18",
    false
   ],
   "academic-integrity": [
    "m1-1-academic-integrity-imani",
    "c19",
    true
   ],
   "paraphrase": [
    "m1-1-paraphrase-maya",
    "c19",
    true
   ],
   "oral-citation": [
    "m1-1-oral-citation-mateo",
    "c19",
    "oral|oral"
   ],
   "deadline": [
    "m1-1-deadline-jordan",
    "c19",
    false
   ]
  }
 },
 "u1-respectful-audience": {
  "num": "1.2",
  "terms": {
   "audience": [
    "m1-2-audience-imani",
    "c02",
    false
   ],
   "respect": [
    "m1-2-respect-maya",
    "c02",
    true
   ],
   "distraction": [
    "m1-2-distraction-mateo",
    "c02",
    true
   ]
  }
 },
 "u1-symbols-and-meaning": {
  "num": "1.3",
  "terms": {
   "symbol": [
    "m1-3-symbol-jordan",
    "c11",
    true
   ],
   "thought-reference": [
    "m1-3-thought-reference-imani",
    "c11",
    "reference|referencia"
   ],
   "referent": [
    "m1-3-referent-maya",
    "c11",
    true
   ],
   "convention": [
    "m1-3-convention-mateo",
    "c11",
    true
   ],
   "denotation": [
    "m1-3-denotation-jordan",
    "c12",
    true
   ],
   "connotation": [
    "m1-3-connotation-imani",
    "c12",
    true
   ],
   "context": [
    "m1-3-context-maya",
    "c12",
    true
   ],
   "signifier": [
    "m1-3-signifier-mateo",
    "c15",
    false
   ],
   "signified": [
    "m1-3-signified-jordan",
    "c15",
    false
   ],
   "symbolic-interactionism": [
    "m1-3-symbolic-interactionism-imani",
    "c15",
    true
   ]
  }
 },
 "u1-transactional-communication": {
  "num": "1.4",
  "terms": {
   "sender": [
    "m1-4-sender-maya",
    "c02",
    false
   ],
   "receiver": [
    "m1-4-receiver-mateo",
    "c02",
    false
   ],
   "message": [
    "m1-4-message-jordan",
    "c02",
    false
   ],
   "channel": [
    "m1-4-channel-imani",
    "c02",
    false
   ],
   "noise": [
    "m1-4-noise-maya",
    "c03",
    false
   ],
   "feedback": [
    "m1-4-feedback-mateo",
    "c03",
    false
   ],
   "context": [
    "m1-4-context-jordan",
    "c03",
    true
   ],
   "encoding": [
    "m1-4-encoding-imani",
    "c16",
    false
   ],
   "decoding": [
    "m1-4-decoding-maya",
    "c16",
    false
   ],
   "worldview": [
    "m1-4-worldview-mateo",
    "c16",
    false
   ]
  }
 },
 "u1-communication-barriers": {
  "num": "1.5",
  "terms": {
   "clarification": [
    "m1-5-clarification-jordan",
    "c02",
    false
   ],
   "physical-noise": [
    "m1-5-physical-noise-imani",
    "c11",
    "physical|físico"
   ],
   "physiological-noise": [
    "m1-5-physiological-noise-maya",
    "c11",
    "physiological|fisiológico"
   ],
   "psychological-noise": [
    "m1-5-psychological-noise-mateo",
    "c11",
    "psychological|psicológico"
   ],
   "semantic-noise": [
    "m1-5-semantic-noise-jordan",
    "c11",
    "semantic|semántico"
   ]
  }
 },
 "u1-speech-anxiety": {
  "num": "1.6",
  "terms": {
   "speech-anxiety": [
    "m1-6-speech-anxiety-imani",
    "c02",
    "anxiety|ansiedad"
   ],
   "rehearsal": [
    "m1-6-rehearsal-maya",
    "c02",
    false
   ],
   "strategy": [
    "m1-6-strategy-mateo",
    "c02",
    true
   ]
  }
 },
 "u1-delivery-fundamentals": {
  "num": "1.7",
  "terms": {
   "vocal-delivery": [
    "m1-7-vocal-delivery-jordan",
    "c02",
    "vocal|vocal"
   ],
   "posture": [
    "m1-7-posture-imani",
    "c02",
    true
   ],
   "eye-contact": [
    "m1-7-eye-contact-maya",
    "c02",
    "contact|contacto"
   ],
   "pace": [
    "m1-7-pace-mateo",
    "c02",
    false
   ]
  }
 },
 "u1-ethical-communication": {
  "num": "1.9",
  "terms": {
   "credibility": ["m1-9-credibility-mateo","c02",false],
   "ethics": ["m1-9-ethics-imani","c02",false],
   "plagiarism": [
    "m1-9-plagiarism-jordan",
    "c02",
    false
   ],
   "attribution": [
    "m1-9-attribution-imani",
    "c02",
    true
   ],
   "paraphrase": [
    "m1-9-paraphrase-maya",
    "c02",
    true
   ],
   "disclosure": [
    "m1-9-disclosure-mateo",
    "c02",
    false
   ]
  }
 },
 "u1-keyword-rehearsal": {
  "num": "1.10",
  "terms": {
   "keyword": [
    "m1-10-keyword-jordan",
    "c02",
    false
   ],
   "speaking-outline": [
    "m1-10-speaking-outline-imani",
    "c02",
    false
   ],
   "extemporaneous": [
    "m1-10-extemporaneous-maya",
    "c02",
    "extemporaneous|extemporánea"
   ],
   "central-idea": [
    "m1-10-central-idea-mateo",
    "c02",
    true
   ]
  }
 },
 "u2-audience-analysis": {
  "num": "2.1",
  "terms": {
   "demographic": [
    "m2-1-demographic-jordan",
    "c02",
    true
   ],
   "psychographic": [
    "m2-1-psychographic-imani",
    "c02",
    true
   ],
   "adaptation": [
    "m2-1-adaptation-maya",
    "c02",
    true
   ],
   "context": [
    "m2-1-context-mateo",
    "c02",
    true
   ]
  }
 },
 "u2-listening-peer-feedback": {
  "num": "2.2",
  "terms": {
   "active-listening": [
    "m2-2-active-listening-jordan",
    "c02",
    "active|activa"
   ],
   "feedback": [
    "m2-2-feedback-imani",
    "c02",
    false
   ],
   "specific": [
    "m2-2-specific-maya",
    "c02",
    true
   ]
  }
 },
 "u2-topic-and-purpose": {
  "num": "2.3",
  "terms": {
   "topic": [
    "m2-3-topic-mateo",
    "c02",
    false
   ],
   "general-purpose": [
    "m2-3-general-purpose-jordan",
    "c02",
    true
   ],
   "specific-purpose": [
    "m2-3-specific-purpose-imani",
    "c02",
    true
   ],
   "research-question": [
    "m2-3-research-question-maya",
    "c02",
    false
   ]
  }
 },
 "u2-credible-sources": {
  "num": "2.4",
  "terms": {
   "credibility": [
    "m2-4-credibility-mateo",
    "c02",
    true
   ],
   "relevance": [
    "m2-4-relevance-jordan",
    "c02",
    false
   ],
   "lateral-reading": [
    "m2-4-lateral-reading-imani",
    "c02",
    "lateral|lateral"
   ]
  }
 },
 "u2-gale-search-strategies": {
  "num": "2.5",
  "terms": {
   "database": [
    "m2-5-database-maya",
    "c02",
    false
   ],
   "keyword": [
    "m2-5-keyword-mateo",
    "c02",
    false
   ],
   "relevance": [
    "m2-5-relevance-jordan",
    "c02",
    false
   ]
  }
 },
 "u2-reading-research-notes": {
  "num": "2.6",
  "terms": {
   "reference-entry": [
    "m2-6-reference-entry-imani",
    "c02",
    "reference|referencia"
   ],
   "paraphrase": [
    "m2-6-paraphrase-maya",
    "c02",
    true
   ],
   "peer-review": [
    "m2-6-peer-review-mateo",
    "c02",
    false
   ],
   "annotation": [
    "m2-6-annotation-jordan",
    "c02",
    true
   ]
  }
 },
 "u2-apa-references": {
  "num": "2.7",
  "terms": {
   "author": [
    "m2-7-author-imani",
    "c02",
    true
   ],
   "reference": [
    "m2-7-reference-maya",
    "c02",
    true
   ],
   "doi": [
    "m2-7-doi-mateo",
    "c02",
    false
   ]
  }
 },
 "u2-oral-citations": {
  "num": "2.8",
  "terms": {
   "attribution": [
    "m2-8-attribution-jordan",
    "c02",
    true
   ],
   "credentials": [
    "m2-8-expertise-imani",
    "c02",
    true
   ],
   "oral-citation": [
    "m2-8-oral-citation-maya",
    "c02",
    "oral|oral"
   ]
  }
 },
 "u2-thesis-organization": {
  "num": "2.9",
  "terms": {
   "thesis": [
    "m2-9-thesis-mateo",
    "c02",
    true
   ],
   "main-point": [
    "m2-9-main-point-jordan",
    "c02",
    "point|punto"
   ],
   "chronological": [
    "m2-9-chronological-imani",
    "c02",
    true
   ],
   "topical": [
    "m2-9-topical-maya",
    "c02",
    false
   ]
  }
 },
 "u2-speech-outlines": {
  "num": "2.10",
  "terms": {
   "preparation-outline": [
    "m2-10-preparation-outline-mateo",
    "c02",
    "preparation|preparación"
   ],
   "speaking-outline": [
    "m2-10-speaking-outline-jordan",
    "c02",
    false
   ],
   "subpoint": [
    "m2-10-subpoint-imani",
    "c02",
    false
   ]
  }
 },
 "u2-supporting-evidence": {
  "num": "2.11",
  "terms": {
   "evidence": [
    "m2-11-evidence-maya",
    "c02",
    true
   ],
   "example": [
    "m2-11-example-mateo",
    "c02",
    true
   ],
   "testimony": [
    "m2-11-testimony-jordan",
    "c02",
    true
   ],
   "statistic": [
    "m2-11-statistic-imani",
    "c02",
    true
   ]
  }
 },
 "u3-informative-foundations": {
  "num": "3.1",
  "terms": {
   "inform": [
    "m3-1-inform-maya",
    "c02",
    true
   ],
   "persuade": [
    "m3-1-persuade-mateo",
    "c02",
    true
   ],
   "explain": [
    "m3-1-explain-jordan",
    "c02",
    false
   ]
  }
 },
 "u3-speech-openings-closings": {
  "num": "3.2",
  "terms": {
   "hook": [
    "m3-2-hook-imani",
    "c02",
    false
   ],
   "preview": [
    "m3-2-preview-maya",
    "c02",
    false
   ],
   "signpost": [
    "m3-2-signpost-mateo",
    "c02",
    false
   ],
   "conclusion": [
    "m3-2-conclusion-jordan",
    "c02",
    true
   ]
  }
 },
 "u3-roots-achievements": {
  "num": "3.3",
  "terms": {
   "context": [
    "m3-3-context-imani",
    "c02",
    true
   ],
   "achievement": [
    "m3-3-achievement-maya",
    "c02",
    false
   ],
   "chronology": [
    "m3-3-chronology-mateo",
    "c02",
    true
   ]
  }
 },
 "u3-challenges-legacy": {
  "num": "3.4",
  "terms": {
   "legacy": [
    "m3-4-legacy-jordan",
    "c02",
    false
   ],
   "contribution": [
    "m3-4-contribution-imani",
    "c02",
    true
   ],
   "cause": [
    "m3-4-cause-maya",
    "c02",
    true
   ]
  }
 },
 "u3-true-stories": {
  "num": "3.5",
  "terms": {
   "anecdote": [
    "m3-5-anecdote-mateo",
    "c02",
    true
   ],
   "sequence": [
    "m3-5-sequence-jordan",
    "c02",
    true
   ],
   "attribution": [
    "m3-5-attribution-imani",
    "c02",
    true
   ]
  }
 },
 "u3-presentation-aids": {
  "num": "3.6",
  "terms": {
   "presentation-aid": [
    "m3-6-presentation-aid-maya",
    "c02",
    false
   ],
   "contrast": [
    "m3-6-contrast-mateo",
    "c02",
    true
   ],
   "credit": [
    "m3-6-credit-jordan",
    "c02",
    true
   ]
  }
 },
 "u3-rehearse-revise": {
  "num": "3.7",
  "terms": {
   "rehearsal": [
    "m3-7-rehearsal-imani",
    "c02",
    false
   ],
   "revision": [
    "m3-7-revision-maya",
    "c02",
    true
   ],
   "feedback": [
    "m3-7-feedback-mateo",
    "c02",
    false
   ]
  }
 },
 "u4-delivery-methods": {
  "num": "4.1",
  "terms": {
   "manuscript": [
    "m4-1-manuscript-jordan",
    "c02",
    true
   ],
   "memorized": [
    "m4-1-memorized-imani",
    "c02",
    true
   ],
   "impromptu": [
    "m4-1-impromptu-maya",
    "c02",
    false
   ],
   "extemporaneous": [
    "m4-1-extemporaneous-mateo",
    "c02",
    true
   ]
  }
 },
 "u4-concrete-directions": {
  "num": "4.2",
  "terms": {
   "concrete": [
    "m4-2-concrete-jordan",
    "c02",
    true
   ],
   "sequence": [
    "m4-2-sequence-imani",
    "c02",
    true
   ],
   "command": [
    "m4-2-command-maya",
    "c02",
    false
   ]
  }
 },
 "u4-plan-process": {
  "num": "4.3",
  "terms": {
   "process": [
    "m4-3-process-mateo",
    "c02",
    true
   ],
   "prop": [
    "m4-3-prop-jordan",
    "c02",
    false
   ],
   "chronological": [
    "m4-3-chronological-imani",
    "c02",
    true
   ]
  }
 },
 "u4-step-visuals": {
  "num": "4.4",
  "terms": {
   "close-up": [
    "m4-4-close-up-maya",
    "c02",
    false
   ],
   "caption": [
    "m4-4-caption-mateo",
    "c02",
    false
   ],
   "orientation": [
    "m4-4-orientation-jordan",
    "c02",
    true
   ]
  }
 },
 "u4-props-and-speaking": {
  "num": "4.5",
  "terms": {
   "visibility": [
    "m4-5-visibility-imani",
    "c02",
    true
   ],
   "gesture": [
    "m4-5-gesture-maya",
    "c02",
    true
   ],
   "cue": [
    "m4-5-cue-mateo",
    "c02",
    false
   ]
  }
 },
 "u4-demo-rehearsal": {
  "num": "4.6",
  "terms": {
   "backup-plan": [
    "m4-6-backup-plan-jordan",
    "c02",
    "plan|plan"
   ],
   "troubleshooting": [
    "m4-6-troubleshooting-imani",
    "c02",
    false
   ],
   "timing": [
    "m4-6-timing-maya",
    "c02",
    false
   ]
  }
 },
 "u5-stories-attention": {
  "num": "5.1",
  "terms": {
   "term-1": [
    "m5-1-term-1-mateo",
    "c02",
    false
   ],
   "term-2": [
    "m5-1-term-2-jordan",
    "c02",
    true
   ]
  }
 },
 "u5-choose-story": {
  "num": "5.2",
  "terms": {
   "term-1": [
    "m5-2-term-1-imani",
    "c02",
    "theme|tema"
   ],
   "term-2": [
    "m5-2-term-2-maya",
    "c02",
    false
   ]
  }
 },
 "u5-narrative-arc": {
  "num": "5.3",
  "terms": {
   "term-1": [
    "m5-3-term-1-mateo",
    "c02",
    false
   ],
   "term-2": [
    "m5-3-term-2-jordan",
    "c02",
    false
   ]
  }
 },
 "u5-vivid-details": {
  "num": "5.4",
  "terms": {
   "term-1": [
    "m5-4-term-1-imani",
    "c02",
    true
   ],
   "term-2": [
    "m5-4-term-2-maya",
    "c02",
    true
   ]
  }
 },
 "u5-narrative-rehearsal": {
  "num": "5.5",
  "terms": {
   "term-1": [
    "m5-5-term-1-mateo",
    "c02",
    false
   ],
   "term-2": [
    "m5-5-term-2-jordan",
    "c02",
    true
   ]
  }
 },
 "u6-understanding-persuasion": {
  "num": "6.3",
  "terms": {
   "persuasion": [
    "m6-1-persuasion-imani",
    "c02",
    true
   ],
   "persuasive-goal": [
    "m6-1-persuasive-goal-maya",
    "c02",
    "persuasive|persuasiva"
   ],
   "attitude": [
    "m6-1-attitude-mateo",
    "c02",
    true
   ],
   "audience-adaptation": [
    "m6-1-audience-adaptation-jordan",
    "c02",
    "adaptation|adaptación"
   ]
  }
 },
 "u6-ethos-pathos-logos": {
  "num": "6.4",
  "terms": {
   "ethos": [
    "m6-2-ethos-imani",
    "c02",
    false
   ],
   "pathos": [
    "m6-2-pathos-maya",
    "c02",
    false
   ],
   "logos": [
    "m6-2-logos-mateo",
    "c02",
    false
   ]
  }
 },
 "u6-debatable-question": {
  "num": "6.5",
  "terms": {
   "term-1": [
    "m6-3-term-1-jordan",
    "c02",
    true
   ],
   "term-2": [
    "m6-3-term-2-imani",
    "c02",
    true
   ]
  }
 },
 "u6-claim-arguments": {
  "num": "6.6",
  "terms": {
   "term-1": [
    "m6-4-term-1-maya",
    "c02",
    false
   ],
   "term-2": [
    "m6-4-term-2-mateo",
    "c02",
    false
   ]
  }
 },
 "u6-evidence-map": {
  "num": "6.7",
  "terms": {
   "term-1": [
    "m6-5-term-1-jordan",
    "c02",
    false
   ],
   "term-2": [
    "m6-5-term-2-imani",
    "c02",
    false
   ]
  }
 },
 "u6-sound-reasoning": {
  "num": "6.8",
  "terms": {
   "term-1": [
    "m6-6-term-1-maya",
    "c02",
    true
   ],
   "term-2": [
    "m6-6-term-2-mateo",
    "c02",
    true
   ]
  }
 },
 "u6-fallacies-ads": {
  "num": "6.9",
  "terms": {
   "term-1": [
    "pathos",
    "c02",
    "emotion|emoción"
   ],
   "term-2": [
    "ethos",
    "c02",
    "credibility|credibilidad"
   ],
   "term-3": [
    "logos",
    "c02",
    "logic|lógica"
   ],
   "term-5": [
    "questionable-authority",
    "c02",
    "authority|autoridad"
   ]
  }
 },
 "u6-ad-social-pressure": {
  "num": "6.10",
  "terms": {
   "term-1": [
    "bandwagon",
    "c02",
    false
   ],
   "term-2": [
    "false-dilemma",
    "c02",
    true
   ],
   "term-3": [
    "misleading-claim",
    "c02",
    "implication|implicación"
   ],
   "term-4": [
    "fear-appeal",
    "c02",
    false
   ]
  }
 },
 "u6-ad-ethical-persuasion": {
  "num": "6.11",
  "terms": {
   "term-1": [
    "sample",
    "c02",
    false
   ],
   "term-2": [
    "qualified-claim",
    "c02",
    false
   ],
   "term-3": [
    "statistics-problem",
    "c02",
    "problem|problema"
   ],
   "term-4": [
    "honest-claim",
    "c02",
    "honest|honesta"
   ]
  }
 },
 "u6-persuasive-slides": {
  "num": "6.12",
  "terms": {
   "term-1": [
    "m6-10-term-1-jordan",
    "c02",
    "visual|visual"
   ],
   "term-2": [
    "m6-10-term-2-imani",
    "c02",
    true
   ]
  }
 },
 "u6-counterargument": {
  "num": "6.13",
  "terms": {
   "term-1": [
    "m6-11-term-1-maya",
    "c02",
    true
   ],
   "term-2": [
    "m6-11-term-2-mateo",
    "c02",
    false
   ]
  }
 },
 "u6-persuasive-closing": {
  "num": "6.14",
  "terms": {
   "term-1": [
    "m6-12-term-1-jordan",
    "c02",
    false
   ],
   "term-2": [
    "m6-12-term-2-imani",
    "c02",
    "action|acción"
   ]
  }
 },
 "u6-persuasive-rehearsal": {
  "num": "6.15",
  "terms": {
   "term-1": [
    "m6-13-term-1-maya",
    "c02",
    "oral|oral"
   ],
   "term-2": [
    "m6-13-term-2-mateo",
    "c02",
    true
   ]
  }
 }
};
 const bySlug=new Map();
 for(const [lesson,data] of Object.entries(index)){
   for(const [term,[slug,card,hint]] of Object.entries(data.terms)){
     bySlug.set(slug,{lesson,term,slug,card,hint,num:data.num});
   }
 }
 function showHints(){
   const p=w.SL2.path?.()||'hs';
   try{return (localStorage.getItem('vault-hints:'+p)??(p==='eld'?'on':'off'))==='on'}catch{return p==='eld'}
 }
 function hintLabel(c){
   const pair=c.hint===true?[c.term.en,c.term.es]:c.hint.split('|');
   return (c.hint===true?tr('Cognate','Cognado'):tr('Word clue','Pista de vocabulario'))+' · '+pair.join(' ↔ ');
 }
 function illustrateLessons(){
   const host=document.querySelector('#sl2 [data-lr-lesson]');
   if(!host)return;
   const id=host.dataset.lrLesson;
   const entry=index[id];
   if(!entry)return;
   for(const tile of host.querySelectorAll('[data-lr-flash]:not([data-vv]),[data-d1-fc]:not([data-vv])')){
     const k=tile.dataset.lrFlash||tile.dataset.d1Fc;
     const row=entry.terms[k],front=tile.querySelector('.lr-flashfront,.d1-fc-front');
     if(!row||!front)continue;
     tile.dataset.vv=row[0];
     const pic=document.createElement('img');
     pic.src='media/vocabulary/'+row[0]+'.webp';pic.alt='';pic.className='vvLessonPic';pic.loading='lazy';
     pic.onerror=()=>pic.remove();front.prepend(pic);
     const bar=document.createElement('div');bar.className='vvTools';
     if(tile.tagName==='DETAILS'){const wrap=document.createElement('div');wrap.className='vvLesson';tile.before(wrap);wrap.append(tile,bar)}else tile.append(bar);
     bookmark(bar,row[0]);
     if(row[2]&&showHints())el(bar,'span',row[2]===true?tr('Cognate','Cognado'):hintLabel({hint:row[2]}),'vvClue');
   }
 }
 if(w.MutationObserver&&document.getElementById('sl2')){
   let queued=false;
   new MutationObserver(()=>{
     if(queued||!location.hash.startsWith('#/concept/'))return;
     queued=true;requestAnimationFrame(()=>{queued=false;illustrateLessons()});
   }).observe(document.getElementById('sl2'),{childList:true,subtree:true});
   illustrateLessons();
 }

 const css=el(document.head,'style');
 css.textContent=`
 #sl2 .vv{--vvline:color-mix(in srgb,currentColor 20%,transparent);--vvfill:color-mix(in srgb,currentColor 5%,transparent);padding-bottom:50px}
 .vv .vvHero{background:linear-gradient(108deg,#123433,#185553);color:white;border-radius:22px;display:flex;justify-content:space-between;align-items:center;gap:18px;padding:clamp(20px,4vw,42px);flex-wrap:wrap}
 #sl2 .vvHero h1{color:white;font-size:clamp(30px,4vw,48px);letter-spacing:-.035em;line-height:1.1;margin:10px 0}
 .vvHero small{font-weight:750;letter-spacing:.1em;color:#f6d79b}
 .vvFan{display:flex;max-width:100%;width:335px;padding:8px 0}
 .vvFan img{width:28%;aspect-ratio:3/4;object-fit:cover;box-sizing:border-box;border:4px solid #fffaf0;border-radius:11px;box-shadow:0 4px 10px #0003;transform:rotate(-9deg)}
 .vvFan img+img{margin-left:-4%;transform:translateY(-8px) rotate(-3deg)}
 .vvFan img:nth-child(3){transform:translateY(-8px) rotate(3deg)}.vvFan img:last-child{transform:rotate(9deg)}
 .vvBar{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:14px 0}
 #sl2 .vv :is(button,input,select),#sl2 button.vvSave{font:inherit;font-size:15px;font-weight:600;letter-spacing:normal;white-space:normal;color:inherit;background:transparent;border:1px solid var(--vvline,#898e99);padding:10px 13px;border-radius:12px;min-height:44px;height:auto;max-width:100%;cursor:pointer}
 #sl2 .vv input{flex:1 1 240px;min-width:0;cursor:text}
 #sl2 .vv option{background:white;color:#191b27}
 #sl2 .vv button:hover,#sl2 button.vvSave:hover{box-shadow:inset 0 0 0 1px currentColor}
 #sl2 .vv button[aria-pressed=true],#sl2 .vv button.vvMain,#sl2 button.vvSave[aria-pressed=true]{background:#6041bf;color:white;border-color:#6041bf}
 #sl2 .vv :focus-visible{outline:3px solid #d58724;outline-offset:3px}
 #sl2 .vv [hidden]{display:none!important}
 #sl2 .vvClue{display:block;background:#d4f4ed;color:#104c44;font-size:14px;font-weight:650;line-height:1.45;padding:6px 12px;border-radius:10px;align-self:center;max-width:94%;overflow-wrap:anywhere}
 #sl2 .vvLessonPic{display:block;width:100%;max-width:348px;aspect-ratio:3/2;object-fit:cover;margin:0 auto 12px;border-radius:12px}
 #sl2 .vvLesson{display:flex;flex-direction:column;min-width:0;gap:8px}
 #sl2 .vvLesson>details{flex:1;width:100%;height:auto}
 #sl2 .vvLesson summary{height:auto;display:flex;flex-direction:column;align-items:center}
 #sl2 .vvTools{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:6px 0}
 #sl2 .vv article{content-visibility:auto;contain-intrinsic-size:auto 490px}
 #sl2 .vvVersions{padding:0 14px 10px;font-size:14px}
 #sl2 .vvVersions label{display:flex;align-items:center;justify-content:space-between;gap:8px}
 #sl2 .vv .vvVersions select{padding:5px 12px;min-height:36px}
 .vvGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(266px,100%),1fr));gap:18px;align-items:start}
 .vv article{border:1px solid var(--vvline);border-radius:20px;overflow:hidden;min-width:0;background:var(--vvfill);max-width:540px;width:100%;box-sizing:border-box}
 #sl2 .vv .vvFlip{display:flex;flex-direction:column;align-items:stretch;text-align:center;width:100%;border:0;padding:0;overflow:hidden;gap:10px;padding-bottom:16px;min-height:325px;justify-content:center}
 .vvFan img,.vvFlip img{height:auto}.vvFlip img{width:100%;aspect-ratio:3/2;object-fit:cover}
 .vvFlip strong{font-size:23px;line-height:1.18;letter-spacing:-.02em}
 .vvFlip span,.vvFlip strong{padding:0 16px}
 .vvFlip .vvDef{font-size:19px;text-align:left}
 .vvFlip .vvEx{font-weight:400;font-size:16px;text-align:left;background:var(--vvfill);margin:4px 14px;padding:14px;border-radius:12px}
 .vvFlip .vvFlipCue{align-self:center;padding:6px 14px;background:#613ccd;color:white;border-radius:22px;box-shadow:0 0 13px #916bff85}
 .vvFlip small,.vvNote{font-size:14px;font-weight:500}

 .vv article .vvBar{padding:0 14px;justify-content:space-between}
 .vvStudy{max-width:540px;margin:auto}
 @media(max-width:620px){.vvFan{width:212px}.vv .vvHero{justify-content:center}.vvBar select{flex:auto}}
 `;
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 async function loadCards(){

     const version=encodeURIComponent(w.SLBuild.build?.commit||'vault124');
     const res=await fetch('data/vault-terms.json?v='+version);
     if(!res.ok)throw Error('vault');
     const data=await res.json();
     return Array.from(bySlug.values()).flatMap(row=>{
       const v=data[row.lesson][row.term];
       if(v.college&&w.SL2.path?.()!=='col')return [];
       return [{...v,example:v.example||(row.num.startsWith("1.")?openingExamples[row.term]:null),...row,termId:row.term,term:v.term,id:row.lesson,art:vocabArt[row.lesson]?.[row.term]}];
     });
 }
 w.SL79.vault={loadCards,primary,get,update};
 async function mount(){
   const root=document.getElementById('vvRoot');if(!root)return;

   let cards;
   try{cards=await loadCards();
     for(const card of cards){
       if(card.termId==='accommodation')card.term={...card.term,es:'Adaptación educativa'};
       if(card.termId==='adaptation')card.term={...card.term,es:'Adaptación del mensaje'};
     }
     // Keep case versions in the Vault but leave the game's lesson pool unchanged.
     const mediaName=tr('Media Detective','Detective de medios');
     try{
       const response=await fetch('data/media-words.json?v=142');
       if(!response.ok)throw Error('media words');
       for(const entry of await response.json()){
         cards.push({...entry,num:'6. '+mediaName+' '+entry.caseNo,id:'media-detective',termId:entry.slug});
       }
     }catch{cards.mediaMissing=true}
   }catch{
     root.textContent=tr('Cards could not load. ','No se pudieron cargar las tarjetas. ');
     btn(root,tr('Try again','Reintentar'),mount);return;
   }
   if(!root.isConnected)return;
   const l=lang(), other=l==='es'?'en':'es';
   root.dataset.vvLanguage=l;
   root.replaceChildren();
   const hero=el(root,'div','','vvHero'), copy=el(hero,'div');
   el(copy,'small',tr('SPEAK UP  /  MODULES 1–6','SPEAK UP  /  MÓDULOS 1–6'));
   el(copy,'h1',tr('Vocabulary Vault','Banco de vocabulario'));
   el(copy,'div',tr('Say the meaning aloud. Flip to check.','Di el significado en voz alta. Voltea la tarjeta para comprobarlo.'));
   const play=el(copy,'a',tr('Play Vault Breakers →','Jugar a Vault Breakers →'),'btn primary');play.href='#/breakers';play.style.cssText='display:inline-flex;margin-top:16px;background:#6045be;color:white';
   if(cards.mediaMissing)btn(root,tr('Reload Media Detective terms','Recargar términos de Detective de medios'),mount);
   const fan=el(hero,'div','','vvFan');
   function image(p,c){const img=el(p,'img');img.alt=p===fan?'':c.art?.[l==='es'?2:1]||'';img.loading=p===fan?'eager':'lazy';img.width=348;img.height=232;img.src='media/vocabulary/'+c.slug+'.webp';img.onerror=()=>img.remove()}
   cards.slice(0,4).forEach(c=>image(fan,c));
   const filters=el(root,'div','','vvBar'), search=el(filters,'input');
   search.type='search';search.placeholder=tr('Search in English or Spanish','Buscar en inglés o español');search.setAttribute('aria-label',search.placeholder);
   const labels=[tr('New to me','Nueva para mí'),tr('Still learning','En práctica'),tr('I know this','Ya la sé')];
   function select(p,items,action){
     const s=el(p,'select');s.setAttribute('aria-label',items[0]);items.forEach(x=>el(s,'option',x));s.onchange=action;return s;
   }
   const moduleBox=select(filters,[tr('All modules','Todos los módulos'),...[1,2,3,4,5,6].map(i=>tr('Module ','Módulo ')+i)],()=>{
     lesson.selectedIndex=0;
     for(const opt of [...lesson.options].slice(1))opt.hidden=!!moduleBox.selectedIndex&&!opt.value.startsWith(moduleBox.selectedIndex+'.');
     draw();
   });
   const lessons=[...new Set(cards.map(c=>c.num))];
   const allMedia=tr('6. Media Detective','6. Detective de medios');
   const lesson=select(filters,[tr('All lessons','Todas las lecciones'),...lessons.filter(x=>!x.startsWith(allMedia)),allMedia,...lessons.filter(x=>x.startsWith(allMedia))],draw);
   const status=select(filters,[tr('All words','Todas las palabras'),tr('★ Saved','★ Guardadas'),...labels],draw);
   const sort=select(filters,[tr('Lesson order','Por lección'),'A–Z'],draw);
   let hints=showHints(),only=false;
   const help=el(root,'div','','vvBar');
   const toggle=btn(help,tr('English–Spanish cognates','Cognados inglés–español'),()=>{
     hints=!hints;if(!hints)only=false;
     try{localStorage.setItem('vault-hints:'+(w.SL2.path?.()||'hs'),hints?'on':'off')}catch{}
     updateHelp();draw();
   });
   const focus=btn(help,tr('Only cognates','Solo cognados'),()=>{only=!only;updateHelp();draw()});
   const info=el(help,'span',tr('Cognates look or sound alike and share a meaning. A word clue matches just part of a phrase.','Los cognados se parecen y comparten un significado. Una pista solo relaciona parte de una frase.'),'vvNote');
   function updateHelp(){
     toggle.setAttribute('aria-pressed',String(hints));focus.setAttribute('aria-pressed',String(only));focus.hidden=info.hidden=!hints;
   }
   updateHelp();
   search.oninput=draw;
   const note=el(root,'div',tr('Saved in this browser only. Practice is ungraded.','Solo se guarda en este navegador. La práctica no tiene calificación.'),'vvNote');
   const actions=el(root,'div','','vvBar'),body=el(root,'div');
   const count=el(actions,'strong');count.setAttribute('role','status');
   let deck=[],index=0,studying=false;
   const study=btn(actions,'',()=>{studying=!studying;index=0;if(studying)render();else draw()},'vvMain');
   const shuffle=btn(actions,tr('Shuffle','Mezclar'),()=>{
     for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
     index=0;studying=true;render();
   });
   function draw(){
     studying=false;
     const s=status.selectedIndex;
     const groups=new Map(),q=fold(search.value).replace(/\bkey word\b/g,'keyword');
     for(const c of cards){
       if(moduleBox.selectedIndex&&!c.num.startsWith(moduleBox.selectedIndex+'.'))continue;
       if(lesson.selectedIndex&&(lesson.value===allMedia?!c.caseNo:c.num!==lesson.value))continue;
       if(only&&c.hint!==true)continue;
       const state=get(c.slug);
       if(s&&(s===1?!state.saved:(state.level||0)!==s-2))continue;
       const id=primary(c.slug);
       if(!groups.has(id))groups.set(id,[]);
       groups.get(id).push(c);
     }
     deck=[];
     for(const versions of groups.values()){
       const current=versions.find(c=>fold(c.term.en+' '+c.term.es+(c.caseNo?' Media Detective Detective de medios':'')).replace(/\bkey word\b/g,'keyword').includes(q));
       if(current)deck.push({...current,versions});
     }
     if(sort.selectedIndex)deck.sort((a,b)=>a.term[l].localeCompare(b.term[l],l));
     render();
   }
   function render(){
     body.replaceChildren();body.className=studying?'vvStudy':'vvGrid';
     count.textContent=studying?(index+1)+' / '+deck.length:deck.length+(deck.length===1?tr(' card',' tarjeta'):tr(' cards',' tarjetas'));
     study.textContent=studying?tr('All results','Ver resultados'):tr('Study cards','Estudiar tarjetas');
     study.hidden=!deck.length;shuffle.hidden=deck.length<2;
     if(!deck.length){el(body,'p',tr('No cards match. Try another word or filter.','No hay coincidencias. Prueba otra palabra u otro filtro.'));return}
     if(studying){
       const nav=el(body,'div','','vvBar');
       for(const dir of [-1,1])btn(nav,dir<0?tr('← Previous','← Anterior'):tr('Next →','Siguiente →'),()=>{index=(index+dir+deck.length)%deck.length;render();body.querySelector('.vvFlip').focus()});
     }
     for(const item of studying?[deck[index]]:deck){
       let c=item;
       const box=el(body,'article'),bar=el(box,'div','','vvBar');
       const link=el(bar,'a');
       function setLink(){
         if(c.caseNo){
           link.textContent=tr('Case ','Caso ')+c.caseNo+' ↗';
           const params=new URLSearchParams(location.search);params.set('lang',l);
           link.href='media-detective.html?'+params+'#'+c.caseNo;return;
         }
         link.textContent=tr('Lesson ','Lección ')+c.num+' ↗';
         link.href='#/concept/'+c.id+'/card/'+(c.card==='c19'?'c16':c.card);
       }
       setLink();
       bookmark(bar,c.slug,()=>{if(!studying&&status.selectedIndex===1)draw()});
       let back=false;
       const flip=btn(box,'',()=>{back=!back;if(back)update(c.slug,{reviewed:Date.now()});paint()},'vvFlip');
       function paint(){
         flip.replaceChildren();flip.setAttribute('aria-expanded',String(back));
         if(!back&&c.caseNo)el(flip,'small',tr('Media Detective · Case ','Detective de medios · Caso ')+c.caseNo,'vvClue');
         else if(!back)image(flip,c);
         el(flip,'strong',c.term[l]);
         if(!back){el(flip,'span',c.term[other]).lang=other;if(hints&&c.hint)el(flip,'span',hintLabel(c),'vvClue')}
         else{
           el(flip,'span',c.def[l],'vvDef');
           const model=!c.caseNo&&w.SLWordPractice?.get(c.id,c.termId);
           if(c.caseNo){
             el(flip,'span',tr('Example · ','Ejemplo · ')+c.example[l],'vvEx');
             el(flip,'span',tr('Try saying · ','Intenta decir · ')+c.starter[l],'vvEx');
           }else
           if(model)w.SLWordPractice.append(flip,model,l);
           else if(c.example?.[l])el(flip,'span',tr('Example · ','Ejemplo · ')+c.example[l],'vvEx');
         }
         el(flip,'small',back?tr('↻ Flip back','↻ Volver al término'):tr('↻ Flip card','↻ Voltear tarjeta'),'vvFlipCue');
       }
       paint();
       if(item.versions.length>1){
         const line=el(box,'div','','vvVersions');
         const label=el(line,'label',tr('View in lesson ','Ver en la lección '));
         const picker=select(label,item.versions.map(v=>v.num),()=>{
           c=item.versions[picker.selectedIndex];setLink();paint();
           level.setAttribute('aria-label',tr('Confidence · ','Dominio · ')+c.term[l]);
         });
         picker.selectedIndex=item.versions.findIndex(v=>v.slug===c.slug);
         picker.setAttribute('aria-label',tr('Lesson version for ','Versión de la lección para ')+c.term[l]);
       }
       const foot=el(box,'div','','vvBar');
       if(w.speechSynthesis&&w.SpeechSynthesisUtterance)btn(foot,tr('Listen','Escuchar'),()=>{
         const u=new SpeechSynthesisUtterance(c.caseNo?[c.term[l],c.def[l],c.example[l]].join(". "):c.term[l]);u.lang=l==='es'?'es-US':'en-US';speechSynthesis.cancel();speechSynthesis.speak(u);
       });
       const level=select(foot,labels,()=>{update(c.slug,{level:level.selectedIndex});if(!studying&&status.selectedIndex>=2)draw()});
       level.setAttribute('aria-label',tr('Confidence · ','Dominio · ')+c.term[l]);level.selectedIndex=get(c.slug).level||0;
     }
   }
   draw();
 }
 // The app can change the document language after dispatching the route.
 if(w.MutationObserver)new MutationObserver(()=>{
   const root=document.getElementById('vvRoot');
   if(root?.dataset.vvLanguage && root.dataset.vvLanguage!==lang())mount();
 }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 w.SL2.addRoute('vault',{view:()=>'<div id="sl2-main" class="wrap sl2 app-view vv" data-notr><div id="vvRoot">'+tr('Loading cards…','Cargando tarjetas…')+'</div></div>',after:mount});
})(window);
