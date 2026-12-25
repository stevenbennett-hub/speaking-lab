// Shared lesson and Vault copy. Entries are keyed by lesson and vocabulary ID.
(function(w){
'use strict';
const entries={
 "u1-classroom-orientation": {
  "initiative": {
   "example": {
    "en": "Imani invites a new student to practice before anyone asks.",
    "es": "Imani invita a una estudiante nueva a practicar sin que nadie se lo pida."
   },
   "starter": {
    "en": "I can take initiative by ___.",
    "es": "Puedo tomar la iniciativa si ___."
   }
  },
  "responsibility": {
   "example": {
    "en": "Maya returns the books she promised to bring.",
    "es": "Maya devuelve los libros que prometió traer."
   },
   "starter": {
    "en": "My responsibility on the team is ___.",
    "es": "Mi responsabilidad en el equipo es ___."
   }
  },
  "respect": {
   "example": {
    "en": "Mateo listens to the whole idea before he disagrees.",
    "es": "Mateo escucha la idea completa antes de expresar su desacuerdo."
   },
   "starter": {
    "en": "I can show respect during a discussion by ___.",
    "es": "En una conversación, demuestro respeto cuando ___."
   }
  },
  "accommodation": {
   "example": {
    "en": "Jordan uses approved headphones to hear the directions clearly.",
    "es": "Jordan tiene permiso para usar audífonos y oír bien las instrucciones."
   },
   "starter": {
    "en": "One support that could help a speaker is ___.",
    "es": "Un apoyo que podría ayudar a quien habla es ___."
   }
  },
  "academic-integrity": {
   "example": {
    "en": "Imani names the artist whose drawing she used.",
    "es": "Imani menciona quién hizo el dibujo que usó."
   },
   "starter": {
    "en": "I show academic integrity when I ___.",
    "es": "Demuestro integridad académica cuando ___."
   }
  },
  "paraphrase": {
   "example": {
    "en": "Maya reads “Admission is free” and says the museum charges nothing to enter.",
    "es": "Maya lee «Entrada gratuita» y dice que el museo no cobra por entrar."
   },
   "starter": {
    "en": "In my own words, the author says ___.",
    "es": "En mis propias palabras, el autor dice que ___."
   }
  },
  "oral-citation": {
   "example": {
    "en": "Mateo says, “The park’s website lists two trails.”",
    "es": "Mateo dice «Según la página del parque, hay dos senderos»."
   },
   "starter": {
    "en": "According to the website for ___, ___.",
    "es": "Según la página de ___, ___."
   }
  },
  "deadline": {
   "example": {
    "en": "The group must send its slides by noon on Friday.",
    "es": "El grupo debe enviar sus diapositivas a más tardar el viernes al mediodía."
   },
   "starter": {
    "en": "To meet the deadline, I’ll finish ___ by ___.",
    "es": "Para cumplir con el plazo, terminaré ___ antes de ___."
   }
  }
 },
 "u1-respectful-audience": {
  "audience": {
   "example": {
    "en": "The new students listening to Imani’s tour are her audience.",
    "es": "Los estudiantes nuevos que escuchan a Imani durante el recorrido son su público."
   },
   "starter": {
    "en": "My audience wants to know ___.",
    "es": "Mi público quiere saber ___."
   }
  },
  "respect": {
   "example": {
    "en": "Maya gives her partner time to finish speaking.",
    "es": "Maya le da tiempo a su compañero para terminar de hablar."
   },
   "starter": {
    "en": "I show respect for a speaker when I ___.",
    "es": "Muestro respeto por quien habla cuando ___."
   }
  },
  "distraction": {
   "example": {
    "en": "A phone lights up and Mateo misses the last sentence.",
    "es": "Se enciende un teléfono y Mateo se pierde la última frase."
   },
   "starter": {
    "en": "I can reduce distractions by ___.",
    "es": "Puedo evitar distracciones si ___."
   }
  }
 },
 "u1-symbols-and-meaning": {
  "symbol": {
   "example": {
    "en": "Jordan holds up a heart to represent friendship.",
    "es": "Jordan muestra un corazón para representar la amistad."
   },
   "starter": {
    "en": "For me, ___ is a symbol of ___.",
    "es": "Para mí, ___ es un símbolo de ___."
   }
  },
  "thought-reference": {
   "example": {
    "en": "The word “tree” makes Imani picture a tall oak.",
    "es": "Al oír «árbol», Imani se imagina un roble alto."
   },
   "starter": {
    "en": "When I hear ___, I picture ___.",
    "es": "Cuando escucho ___, me imagino ___."
   }
  },
  "referent": {
   "example": {
    "en": "Maya points to the actual tree she means.",
    "es": "Maya señala el árbol real al que se refiere."
   },
   "starter": {
    "en": "When I say ___, I mean this particular ___.",
    "es": "Cuando digo ___, me refiero en concreto a ___."
   }
  },
  "convention": {
   "example": {
    "en": "The team agrees that a raised hand means pause.",
    "es": "El equipo acuerda que levantar la mano significa hacer una pausa."
   },
   "starter": {
    "en": "In our group, the signal for ___ is ___.",
    "es": "En nuestro grupo, la señal para ___ es ___."
   }
  },
  "denotation": {
   "example": {
    "en": "An apple is a fruit that grows on a tree.",
    "es": "Una manzana es una fruta que crece en un árbol."
   },
   "starter": {
    "en": "The literal meaning of ___ is ___.",
    "es": "El significado literal de ___ es ___."
   }
  },
  "connotation": {
   "example": {
    "en": "A rose makes Imani think of a special celebration.",
    "es": "Una rosa le recuerda a Imani una celebración especial."
   },
   "starter": {
    "en": "The word ___ makes me feel ___.",
    "es": "La palabra ___ me hace sentir ___."
   }
  },
  "context": {
   "example": {
    "en": "A cheer fits a game but might interrupt a quiet ceremony.",
    "es": "Una porra anima un partido, pero podría interrumpir una ceremonia solemne."
   },
   "starter": {
    "en": "In this setting, ___ could mean ___.",
    "es": "En esta situación, ___ podría significar ___."
   }
  },
  "signifier": {
   "example": {
    "en": "The bicycle icon on a sign is the visible signifier.",
    "es": "El dibujo de una bicicleta en una señal es el significante visible."
   },
   "starter": {
    "en": "The mark I can see or hear is ___.",
    "es": "La señal que puedo ver u oír es ___."
   }
  },
  "signified": {
   "example": {
    "en": "The bike icon brings the idea of cycling to mind.",
    "es": "El ícono de la bicicleta evoca la idea de andar en bici."
   },
   "starter": {
    "en": "The idea this sign brings to mind is ___.",
    "es": "La idea que me sugiere esta señal es ___."
   }
  },
  "symbolic-interactionism": {
   "example": {
    "en": "After months of practice, a team handshake comes to mean trust.",
    "es": "Tras meses de práctica, el saludo del equipo llega a significar confianza."
   },
   "starter": {
    "en": "Our group gave ___ a meaning by ___.",
    "es": "En nuestro grupo, ___ adquirió significado cuando ___."
   }
  }
 },
 "u1-transactional-communication": {
  "sender": {
   "example": {
    "en": "Maya sends her partner a note about rehearsal.",
    "es": "Maya le manda a su compañero una nota sobre el ensayo."
   },
   "starter": {
    "en": "As the sender, I want to communicate ___.",
    "es": "Como emisor del mensaje, quiero comunicar ___."
   }
  },
  "receiver": {
   "example": {
    "en": "Mateo reads Maya’s note and checks the time.",
    "es": "Mateo lee la nota de Maya y revisa la hora."
   },
   "starter": {
    "en": "The receiver understands that ___.",
    "es": "Quien recibe el mensaje entiende que ___."
   }
  },
  "message": {
   "example": {
    "en": "Jordan’s note says, “Meet me in the library at three.”",
    "es": "La nota de Jordan dice «Nos vemos en la biblioteca a las tres»."
   },
   "starter": {
    "en": "The message I want to share is ___.",
    "es": "El mensaje que quiero compartir es ___."
   }
  },
  "channel": {
   "example": {
    "en": "Imani sends a voice message instead of a printed invitation.",
    "es": "Imani envía un mensaje de voz en vez de una invitación impresa."
   },
   "starter": {
    "en": "I chose ___ as my channel because ___.",
    "es": "Elegí ___ como canal porque ___."
   }
  },
  "noise": {
   "example": {
    "en": "A drumbeat covers the last words of Maya’s announcement.",
    "es": "El sonido de un tambor tapa las últimas palabras del anuncio de Maya."
   },
   "starter": {
    "en": "The message was hard to follow because ___.",
    "es": "Me costó seguir el mensaje porque ___."
   }
  },
  "feedback": {
   "example": {
    "en": "Mateo nods, so his partner knows he understands.",
    "es": "Mateo asiente y su compañero sabe que entendió."
   },
   "starter": {
    "en": "My listener showed me ___ by ___.",
    "es": "Me di cuenta de que mi oyente ___ cuando ___."
   }
  },
  "context": {
   "example": {
    "en": "Jordan whispers in the library and projects his voice in the gym.",
    "es": "Jordan susurra en la biblioteca y proyecta la voz en el gimnasio."
   },
   "starter": {
    "en": "I changed how I spoke because ___.",
    "es": "Cambié mi manera de hablar porque ___."
   }
  },
  "encoding": {
   "example": {
    "en": "Imani turns her plan into a sketch with arrows.",
    "es": "Imani convierte su plan en un dibujo con flechas."
   },
   "starter": {
    "en": "I can express this idea through ___.",
    "es": "Puedo expresar esta idea mediante ___."
   }
  },
  "decoding": {
   "example": {
    "en": "Maya interprets the arrow as a turn to the left.",
    "es": "Maya interpreta la flecha como una indicación de girar a la izquierda."
   },
   "starter": {
    "en": "I understood the signal to mean ___.",
    "es": "Interpreté la señal como ___."
   }
  },
  "worldview": {
   "example": {
    "en": "Growing up near a river shapes how Mateo sees water use.",
    "es": "Crecer cerca de un río influye en cómo Mateo ve el uso del agua."
   },
   "starter": {
    "en": "An experience that shaped my view of ___ was ___.",
    "es": "Una experiencia que cambió mi forma de ver ___ fue ___."
   }
  }
 },
 "u1-communication-barriers": {
  "clarification": {
   "example": {
    "en": "Jordan asks, “Do you mean this Friday or next Friday?”",
    "es": "Jordan pregunta «¿Te refieres a este viernes o al próximo?»."
   },
   "starter": {
    "en": "When you say ___, do you mean ___?",
    "es": "Cuando dices ___, ¿te refieres a ___?"
   }
  },
  "physical-noise": {
   "example": {
    "en": "Music from the hallway makes the speaker hard to hear.",
    "es": "La música del pasillo impide oír bien a quien habla."
   },
   "starter": {
    "en": "A sound that could interrupt my speech is ___.",
    "es": "Un sonido que podría interrumpir mi discurso es ___."
   }
  },
  "physiological-noise": {
   "example": {
    "en": "A headache makes it hard for Maya to focus on a story.",
    "es": "A Maya le cuesta concentrarse en el relato porque le duele la cabeza."
   },
   "starter": {
    "en": "Listening can be difficult when the body ___.",
    "es": "Puede ser difícil escuchar cuando el cuerpo ___."
   }
  },
  "psychological-noise": {
   "example": {
    "en": "Mateo keeps thinking about tomorrow’s game and misses a detail.",
    "es": "Mateo sigue pensando en el partido de mañana y se pierde un detalle."
   },
   "starter": {
    "en": "A thought that might distract a listener is ___.",
    "es": "Una idea que podría distraer a quien escucha es ___."
   }
  },
  "semantic-noise": {
   "example": {
    "en": "Jordan hears “bat” and thinks of baseball during a talk about animals.",
    "es": "Jordan oye «banco» y piensa en dinero durante una charla sobre parques."
   },
   "starter": {
    "en": "People might understand ___ in two ways, ___ and ___.",
    "es": "La palabra ___ puede tener dos sentidos, ___ y ___."
   }
  }
 },
 "u1-speech-anxiety": {
  "speech-anxiety": {
   "example": {
    "en": "Imani’s hands shake a little before she begins speaking.",
    "es": "A Imani le tiemblan un poco las manos antes de empezar a hablar."
   },
   "starter": {
    "en": "A nervous speaker might notice ___.",
    "es": "Alguien con nervios al hablar podría notar ___."
   }
  },
  "rehearsal": {
   "example": {
    "en": "Maya practices her opening aloud in front of a mirror.",
    "es": "Maya ensaya el inicio en voz alta frente al espejo."
   },
   "starter": {
    "en": "During rehearsal, I’ll practice ___.",
    "es": "Durante el ensayo, practicaré ___."
   }
  },
  "strategy": {
   "example": {
    "en": "Mateo marks a pause on his card to slow down.",
    "es": "Mateo marca una pausa en su tarjeta para hablar más despacio."
   },
   "starter": {
    "en": "One strategy I can try is ___.",
    "es": "Una estrategia que puedo probar es ___."
   }
  }
 },
 "u1-delivery-fundamentals": {
  "vocal-delivery": {
   "example": {
    "en": "Jordan stresses “today” so listeners hear the urgency.",
    "es": "Jordan enfatiza «hoy» para transmitir urgencia."
   },
   "starter": {
    "en": "I’ll change my voice on ___ to show ___.",
    "es": "Cambiaré la voz al decir ___ para expresar ___."
   }
  },
  "posture": {
   "example": {
    "en": "Imani sits upright and relaxes her shoulders.",
    "es": "Imani se sienta con la espalda recta y relaja los hombros."
   },
   "starter": {
    "en": "My posture can help me ___.",
    "es": "Mi postura puede ayudarme a ___."
   }
  },
  "eye-contact": {
   "example": {
    "en": "Maya looks up from her notes to connect with listeners.",
    "es": "Maya levanta la vista de sus notas para conectar con el público."
   },
   "starter": {
    "en": "I can look toward my audience when ___.",
    "es": "Puedo mirar hacia el público cuando ___."
   }
  },
  "pace": {
   "example": {
    "en": "Mateo slows down to give a street address.",
    "es": "Mateo habla más despacio al dar una dirección."
   },
   "starter": {
    "en": "I’ll slow down when I say ___.",
    "es": "Hablaré más despacio cuando diga ___."
   }
  }
 },
 "u1-ethical-communication": {
  "plagiarism": {
   "example": {
    "en": "Jordan copies a paragraph and presents it as his own.",
    "es": "Jordan copia un párrafo y lo presenta como si fuera suyo."
   },
   "starter": {
    "en": "To avoid plagiarism, I can ___.",
    "es": "Para evitar el plagio, puedo ___."
   }
  },
  "attribution": {
   "example": {
    "en": "Imani credits the photographer who took the picture.",
    "es": "Imani menciona a la fotógrafa que tomó la foto."
   },
   "starter": {
    "en": "This image was created by ___.",
    "es": "La persona que creó esta imagen es ___."
   }
  },
  "paraphrase": {
   "example": {
    "en": "Maya summarizes the park notice in her own words and names the park as her source.",
    "es": "Maya resume el aviso del parque con sus palabras y menciona al parque como fuente."
   },
   "starter": {
    "en": "The source explains that ___.",
    "es": "La fuente explica que ___."
   }
  },
  "disclosure": {
   "example": {
    "en": "Mateo tells the class he used a spelling tool on his slides.",
    "es": "Mateo explica que usó un corrector de ortografía en sus diapositivas."
   },
   "starter": {
    "en": "I used ___ to help me with ___.",
    "es": "Usé ___ para ayudarme con ___."
   }
  }
 },
 "u1-keyword-rehearsal": {
  "keyword": {
   "example": {
    "en": "“Lunch” reminds Jordan to tell his cafeteria story.",
    "es": "«Almuerzo» le recuerda a Jordan que cuente su historia del comedor."
   },
   "starter": {
    "en": "The key word ___ reminds me to mention ___.",
    "es": "La palabra clave ___ me recuerda que debo mencionar ___."
   }
  },
  "speaking-outline": {
   "example": {
    "en": "Imani’s note card reads “problem, idea, next step.”",
    "es": "La tarjeta de Imani dice «problema, idea, próximo paso»."
   },
   "starter": {
    "en": "The first cue on my speaking outline is ___.",
    "es": "La primera pista de mi esquema es ___."
   }
  },
  "extemporaneous": {
   "example": {
    "en": "Maya practices her points but chooses her words as she speaks.",
    "es": "Maya practica sus ideas, pero elige las palabras al hablar."
   },
   "starter": {
    "en": "I can speak from notes by ___.",
    "es": "Puedo hablar con ayuda de mis notas si ___."
   }
  },
  "central-idea": {
   "example": {
    "en": "Mateo argues throughout his talk that a garden can bring neighbors together.",
    "es": "Mateo sostiene durante toda su charla que un jardín puede unir al vecindario."
   },
   "starter": {
    "en": "My central idea is that ___.",
    "es": "Mi idea central es que ___."
   }
  }
 },
 "u2-audience-analysis": {
  "demographic": {
   "example": {
    "en": "Jordan learns that most guests are ninth graders.",
    "es": "Jordan se entera de que la mayoría de los invitados cursa noveno grado."
   },
   "starter": {
    "en": "One demographic detail about this audience is ___.",
    "es": "Un dato demográfico de este público es ___."
   }
  },
  "psychographic": {
   "example": {
    "en": "Imani asks which school issues matter most to listeners.",
    "es": "Imani pregunta qué temas escolares le importan más al público."
   },
   "starter": {
    "en": "My listeners care about ___.",
    "es": "A mi público le importa ___."
   }
  },
  "adaptation": {
   "example": {
    "en": "Maya replaces a technical diagram with a familiar picture for beginners.",
    "es": "Maya cambia un diagrama técnico por una imagen familiar para principiantes."
   },
   "starter": {
    "en": "To reach these listeners, I’ll change ___.",
    "es": "Para conectar con este público, cambiaré ___."
   }
  },
  "context": {
   "example": {
    "en": "Mateo keeps his outdoor announcement short because a game is starting.",
    "es": "Mateo acorta su anuncio al aire libre porque empieza un partido."
   },
   "starter": {
    "en": "The setting affects my speech because ___.",
    "es": "El lugar influye en mi discurso porque ___."
   }
  }
 },
 "u2-listening-peer-feedback": {
  "active-listening": {
   "example": {
    "en": "Jordan repeats a partner’s idea and asks if he understood.",
    "es": "Jordan repite la idea de su compañero y pregunta si entendió bien."
   },
   "starter": {
    "en": "I heard you say ___. Is that right?",
    "es": "Entendí que ___. ¿Es así?"
   }
  },
  "feedback": {
   "example": {
    "en": "Imani says the pause helped her remember the date.",
    "es": "Imani dice que la pausa le ayudó a recordar la fecha."
   },
   "starter": {
    "en": "One thing that helped me follow you was ___.",
    "es": "Algo que me ayudó a seguir tu explicación fue ___."
   }
  },
  "specific": {
   "example": {
    "en": "Maya says “Pause after the question” instead of “Do better.”",
    "es": "Maya dice «Haz una pausa después de la pregunta» en vez de «Hazlo mejor»."
   },
   "starter": {
    "en": "One specific change I suggest is ___.",
    "es": "Un cambio concreto que sugiero es ___."
   }
  }
 },
 "u2-topic-and-purpose": {
  "topic": {
   "example": {
    "en": "Mateo chooses neighborhood murals as his subject.",
    "es": "Mateo elige los murales del barrio como tema."
   },
   "starter": {
    "en": "The topic I want to explore is ___.",
    "es": "El tema que quiero explorar es ___."
   }
  },
  "general-purpose": {
   "example": {
    "en": "Jordan wants to inform his class about local art.",
    "es": "Jordan quiere informar a su clase sobre el arte local."
   },
   "starter": {
    "en": "My general purpose is to ___.",
    "es": "Mi propósito general es ___."
   }
  },
  "specific-purpose": {
   "example": {
    "en": "Imani wants classmates to identify two symbols in a mural.",
    "es": "Imani quiere que la clase identifique dos símbolos en un mural."
   },
   "starter": {
    "en": "After my talk, listeners will be able to ___.",
    "es": "Después de mi charla, el público podrá ___."
   }
  },
  "research-question": {
   "example": {
    "en": "Maya asks how the artist chose the people in the mural.",
    "es": "Maya pregunta cómo eligió la artista a las personas del mural."
   },
   "starter": {
    "en": "My research question is “How did ___?”",
    "es": "Mi pregunta de investigación es «¿Cómo ___?»."
   }
  }
 },
 "u2-credible-sources": {
  "credibility": {
   "example": {
    "en": "Mateo checks whether the writer actually studied the river.",
    "es": "Mateo comprueba si el autor realmente estudió el río."
   },
   "starter": {
    "en": "I trust this source on this topic because ___.",
    "es": "Confío en esta fuente sobre el tema porque ___."
   }
  },
  "relevance": {
   "example": {
    "en": "A bus map helps Jordan explain routes but says nothing about fares.",
    "es": "Un mapa le sirve a Jordan para explicar las rutas, pero no las tarifas."
   },
   "starter": {
    "en": "This source fits my question because ___.",
    "es": "Esta fuente responde a mi pregunta porque ___."
   }
  },
  "lateral-reading": {
   "example": {
    "en": "Imani opens other sites to check who funds a report.",
    "es": "Imani abre otros sitios para averiguar quién financia un informe."
   },
   "starter": {
    "en": "I’ll check what other sources say about ___.",
    "es": "Voy a consultar otras fuentes para averiguar ___."
   }
  }
 },
 "u2-gale-search-strategies": {
  "database": {
   "example": {
    "en": "Maya searches the library’s collection of newspaper articles.",
    "es": "Maya busca en la colección de artículos de prensa de la biblioteca."
   },
   "starter": {
    "en": "I’ll use a database to find ___.",
    "es": "Usaré una base de datos para encontrar ___."
   }
  },
  "keyword": {
   "example": {
    "en": "Mateo types “urban gardens” into the search box.",
    "es": "Mateo escribe «huertos urbanos» en el buscador."
   },
   "starter": {
    "en": "A useful search keyword for my topic is ___.",
    "es": "Una palabra clave útil para mi búsqueda es ___."
   }
  },
  "relevance": {
   "example": {
    "en": "Jordan keeps an article on bus delays for his question about late arrivals.",
    "es": "Jordan guarda un artículo sobre retrasos de autobuses para investigar las llegadas tarde."
   },
   "starter": {
    "en": "This result is relevant because ___.",
    "es": "Este resultado me sirve porque ___."
   }
  }
 },
 "u2-reading-research-notes": {
  "reference-entry": {
   "example": {
    "en": "Imani reads an encyclopedia entry to get an overview of jazz.",
    "es": "Imani lee una entrada de enciclopedia para conocer lo básico del jazz."
   },
   "starter": {
    "en": "This reference entry helped me understand ___.",
    "es": "Esta entrada me ayudó a entender ___."
   }
  },
  "paraphrase": {
   "example": {
    "en": "Maya closes the article and writes the main idea in her own words with a citation.",
    "es": "Maya cierra el artículo y anota la idea principal con sus palabras y una cita."
   },
   "starter": {
    "en": "In my own words, the study found ___.",
    "es": "En mis propias palabras, el estudio encontró que ___."
   }
  },
  "peer-review": {
   "example": {
    "en": "Other scientists check the methods before a journal publishes the study.",
    "es": "Otros científicos revisan los métodos antes de que la revista publique el estudio."
   },
   "starter": {
    "en": "A reviewer might ask the author ___.",
    "es": "Quien revisa el estudio podría preguntar ___."
   }
  },
  "annotation": {
   "example": {
    "en": "Jordan writes “Explains costs, useful for my second point” beside a source.",
    "es": "Jordan anota «Explica los costos, sirve para mi segundo punto» junto a una fuente."
   },
   "starter": {
    "en": "I’ll use this source to ___.",
    "es": "Usaré esta fuente para ___."
   }
  }
 },
 "u2-apa-references": {
  "author": {
   "example": {
    "en": "Imani finds the writer’s name under the headline.",
    "es": "Imani encuentra el nombre de la autora debajo del titular."
   },
   "starter": {
    "en": "The author of this article is ___.",
    "es": "La persona que escribió este artículo es ___."
   }
  },
  "reference": {
   "example": {
    "en": "Maya lists the writer, date, title and publication so others can find the article.",
    "es": "Maya anota autor, fecha, título y publicación para que otros encuentren el artículo."
   },
   "starter": {
    "en": "My reference helps readers find ___.",
    "es": "Mi referencia ayuda a encontrar ___."
   }
  },
  "doi": {
   "example": {
    "en": "Mateo uses an article’s DOI to find it after the journal moves online.",
    "es": "Mateo usa el DOI de un artículo para encontrarlo cuando la revista cambia de sitio web."
   },
   "starter": {
    "en": "I can use the DOI to ___.",
    "es": "Puedo usar el DOI para ___."
   }
  }
 },
 "u2-oral-citations": {
  "attribution": {
   "example": {
    "en": "Jordan says who made the chart before he discusses it.",
    "es": "Jordan dice quién hizo la gráfica antes de comentarla."
   },
   "starter": {
    "en": "The person or group behind this information is ___.",
    "es": "Esta información proviene de ___."
   }
  },
  "credentials": {
   "example": {
    "en": "Imani mentions that the speaker has trained nurses for ten years.",
    "es": "Imani menciona que la ponente lleva diez años formando al personal de enfermería."
   },
   "starter": {
    "en": "This person’s experience with ___ matters because ___.",
    "es": "La experiencia de esta persona en ___ importa porque ___."
   }
  },
  "oral-citation": {
   "example": {
    "en": "Maya says, “The museum’s exhibit guide describes three tools.”",
    "es": "Maya dice «La guía de la exposición del museo describe tres herramientas»."
   },
   "starter": {
    "en": "According to ___, the main finding was ___.",
    "es": "Según ___, el hallazgo principal fue ___."
   }
  }
 },
 "u2-thesis-organization": {
  "thesis": {
   "example": {
    "en": "Mateo argues that shade trees make the playground more usable.",
    "es": "Mateo sostiene que los árboles dan sombra y permiten aprovechar mejor el patio."
   },
   "starter": {
    "en": "My thesis is that ___.",
    "es": "Mi tesis es que ___."
   }
  },
  "main-point": {
   "example": {
    "en": "Jordan devotes one section of his talk to the cost of the project.",
    "es": "Jordan dedica una sección de su charla al costo del proyecto."
   },
   "starter": {
    "en": "One main point that supports my thesis is ___.",
    "es": "Un punto principal que apoya mi tesis es ___."
   }
  },
  "chronological": {
   "example": {
    "en": "Imani describes the artist’s childhood, first exhibit and later career.",
    "es": "Imani describe la infancia de la artista, su primera exposición y su carrera posterior."
   },
   "starter": {
    "en": "First ___ happened, and later ___.",
    "es": "Primero ocurrió ___ y después ___."
   }
  },
  "topical": {
   "example": {
    "en": "Maya organizes her city tour by food, music and sports.",
    "es": "Maya agrupa la información sobre la ciudad por gastronomía, música y deportes."
   },
   "starter": {
    "en": "I’ll group my ideas into ___ and ___.",
    "es": "Agruparé mis ideas en ___ y ___."
   }
  }
 },
 "u2-speech-outlines": {
  "preparation-outline": {
   "example": {
    "en": "Mateo writes full sentences and adds his sources before rehearsing.",
    "es": "Mateo escribe oraciones completas y añade sus fuentes antes de ensayar."
   },
   "starter": {
    "en": "In my preparation outline, I’ll include ___.",
    "es": "En mi esquema de preparación incluiré ___."
   }
  },
  "speaking-outline": {
   "example": {
    "en": "Jordan turns a page of notes into three short reminders.",
    "es": "Jordan convierte una página de notas en tres recordatorios breves."
   },
   "starter": {
    "en": "While speaking, I’ll use ___ to remind me of ___.",
    "es": "Al hablar, usaré ___ para recordar ___."
   }
  },
  "subpoint": {
   "example": {
    "en": "Under “Cost,” Imani lists the price of seeds.",
    "es": "Bajo «Costo», Imani anota el precio de las semillas."
   },
   "starter": {
    "en": "One detail under my main point is ___.",
    "es": "Un detalle que apoya mi punto principal es ___."
   }
  }
 },
 "u2-supporting-evidence": {
  "evidence": {
   "example": {
    "en": "Maya shows dated photos to support her claim that the trail flooded.",
    "es": "Maya muestra fotos con fecha para apoyar su afirmación de que se inundó el sendero."
   },
   "starter": {
    "en": "My evidence supports the claim because ___.",
    "es": "Esta evidencia apoya mi afirmación porque ___."
   }
  },
  "example": {
   "example": {
    "en": "Mateo shows an apple as one example of fresh produce.",
    "es": "Mateo muestra una manzana como ejemplo de un producto fresco."
   },
   "starter": {
    "en": "One example of ___ is ___.",
    "es": "Un ejemplo de ___ es ___."
   }
  },
  "testimony": {
   "example": {
    "en": "Jordan shares a crossing guard’s account of morning traffic.",
    "es": "Jordan comparte el relato de una persona que ayuda a cruzar la calle por la mañana."
   },
   "starter": {
    "en": "A witness described ___.",
    "es": "Una persona que estuvo allí contó que ___."
   }
  },
  "statistic": {
   "example": {
    "en": "In Imani’s class poll, 12 of 20 students chose music.",
    "es": "En la encuesta de Imani, 12 de 20 estudiantes eligieron música."
   },
   "starter": {
    "en": "In this group, ___ out of ___ chose ___.",
    "es": "En este grupo, ___ de ___ eligieron ___."
   }
  }
 },
 "u3-informative-foundations": {
  "inform": {
   "example": {
    "en": "Maya teaches her class where the river begins.",
    "es": "Maya enseña a su clase dónde nace el río."
   },
   "starter": {
    "en": "I want my audience to learn ___.",
    "es": "Quiero que mi público aprenda ___."
   }
  },
  "persuade": {
   "example": {
    "en": "Mateo asks classmates to bring reusable bottles.",
    "es": "Mateo pide a la clase que traiga botellas reutilizables."
   },
   "starter": {
    "en": "I want to persuade listeners to ___.",
    "es": "Me gustaría convencer a mis oyentes de ___."
   }
  },
  "explain": {
   "example": {
    "en": "Jordan shows how turning one gear moves the next.",
    "es": "Jordan muestra cómo al girar un engranaje se mueve el siguiente."
   },
   "starter": {
    "en": "Here’s how ___ works.",
    "es": "Así funciona ___."
   }
  }
 },
 "u3-speech-openings-closings": {
  "hook": {
   "example": {
    "en": "Imani opens by asking, “What would you do with one extra hour?”",
    "es": "Imani empieza preguntando «¿Qué harían con una hora más?»."
   },
   "starter": {
    "en": "Imagine waking up to ___.",
    "es": "Imagina que al despertar ___."
   }
  },
  "preview": {
   "example": {
    "en": "Maya names the two places she will describe.",
    "es": "Maya nombra los dos lugares que va a describir."
   },
   "starter": {
    "en": "First I’ll cover ___, then ___.",
    "es": "Primero hablaré de ___ y luego de ___."
   }
  },
  "signpost": {
   "example": {
    "en": "Mateo says, “Now let’s move to my second point.”",
    "es": "Mateo dice «Pasemos ahora a mi segundo punto»."
   },
   "starter": {
    "en": "The next part of my talk is about ___.",
    "es": "La siguiente parte de mi charla trata de ___."
   }
  },
  "conclusion": {
   "example": {
    "en": "Jordan ends by returning to his opening question and answering it.",
    "es": "Jordan termina retomando y respondiendo la pregunta inicial."
   },
   "starter": {
    "en": "The main idea I hope you remember is ___.",
    "es": "La idea que espero que recuerden es ___."
   }
  }
 },
 "u3-roots-achievements": {
  "context": {
   "example": {
    "en": "Imani describes the neighborhood before explaining why the mural mattered.",
    "es": "Imani describe el barrio antes de explicar por qué el mural fue importante."
   },
   "starter": {
    "en": "At that time, people in the community ___.",
    "es": "En esa época, la gente de la comunidad ___."
   }
  },
  "achievement": {
   "example": {
    "en": "Maya describes how a runner finished her first marathon.",
    "es": "Maya cuenta cómo una corredora terminó su primer maratón."
   },
   "starter": {
    "en": "One achievement worth noting is ___.",
    "es": "Un logro que merece atención es ___."
   }
  },
  "chronology": {
   "example": {
    "en": "Mateo puts the band’s first concert before its first album on a timeline.",
    "es": "Mateo coloca el primer concierto del grupo antes de su primer disco en una línea de tiempo."
   },
   "starter": {
    "en": "Before ___ happened, ___.",
    "es": "Antes de que ocurriera ___, ___."
   }
  }
 },
 "u3-challenges-legacy": {
  "legacy": {
   "example": {
    "en": "Jordan shows how a teacher’s reading club continues after her retirement.",
    "es": "Jordan muestra que el club de lectura de una maestra sigue activo tras su jubilación."
   },
   "starter": {
    "en": "We can still see this person’s legacy in ___.",
    "es": "Todavía vemos el legado de esta persona en ___."
   }
  },
  "contribution": {
   "example": {
    "en": "Imani explains how a neighbor supplied tools for a shared garden.",
    "es": "Imani explica que un vecino aportó herramientas para un huerto comunitario."
   },
   "starter": {
    "en": "One contribution that made a difference was ___.",
    "es": "Una contribución que marcó la diferencia fue ___."
   }
  },
  "cause": {
   "example": {
    "en": "Maya shows how a burst pipe caused the gym to close.",
    "es": "Maya explica cómo una tubería rota provocó el cierre del gimnasio."
   },
   "starter": {
    "en": "One cause of ___ was ___.",
    "es": "Una causa de ___ fue ___."
   }
  }
 },
 "u3-true-stories": {
  "anecdote": {
   "example": {
    "en": "Mateo tells a short story about missing his first bus to practice.",
    "es": "Mateo cuenta que una vez perdió el primer autobús para ir a entrenar."
   },
   "starter": {
    "en": "I remember one time when ___.",
    "es": "Recuerdo una vez que ___."
   }
  },
  "sequence": {
   "example": {
    "en": "Jordan describes the audition, the rehearsals and then opening night.",
    "es": "Jordan describe la audición, los ensayos y luego el estreno."
   },
   "starter": {
    "en": "After ___, the next event was ___.",
    "es": "Después de ___, lo siguiente que ocurrió fue ___."
   }
  },
  "attribution": {
   "example": {
    "en": "Imani names the neighbor who shared the story in an interview.",
    "es": "Imani menciona a la vecina que contó la historia en una entrevista."
   },
   "starter": {
    "en": "I learned this story from ___.",
    "es": "Conocí esta historia gracias a ___."
   }
  }
 },
 "u3-presentation-aids": {
  "presentation-aid": {
   "example": {
    "en": "Maya displays a map so listeners can follow the trip.",
    "es": "Maya muestra un mapa para que el público siga el recorrido."
   },
   "starter": {
    "en": "This visual helps listeners see ___.",
    "es": "Este apoyo visual permite al público ver ___."
   }
  },
  "contrast": {
   "example": {
    "en": "Mateo places dark letters on a pale slide so they stand out.",
    "es": "Mateo usa letras oscuras sobre un fondo claro para que resalten."
   },
   "starter": {
    "en": "I can improve contrast by ___.",
    "es": "Puedo mejorar el contraste si ___."
   }
  },
  "credit": {
   "example": {
    "en": "Jordan puts the artist’s name under the painting on his slide.",
    "es": "Jordan pone el nombre del artista debajo del cuadro en su diapositiva."
   },
   "starter": {
    "en": "Credit for this artwork goes to ___.",
    "es": "Esta obra es de ___."
   }
  }
 },
 "u3-rehearse-revise": {
  "rehearsal": {
   "example": {
    "en": "Imani practices changing slides while she speaks.",
    "es": "Imani practica cómo cambiar las diapositivas mientras habla."
   },
   "starter": {
    "en": "In my next rehearsal, I’ll focus on ___.",
    "es": "En mi próximo ensayo, me concentraré en ___."
   }
  },
  "revision": {
   "example": {
    "en": "Maya replaces a long list of dates with a short timeline.",
    "es": "Maya sustituye una lista larga de fechas por una línea de tiempo breve."
   },
   "starter": {
    "en": "I revised ___ so that ___.",
    "es": "Cambié ___ para que ___."
   }
  },
  "feedback": {
   "example": {
    "en": "Mateo’s partner says the map helped her follow the story.",
    "es": "La compañera de Mateo dice que el mapa le ayudó a seguir el relato."
   },
   "starter": {
    "en": "After hearing feedback, I’ll try ___.",
    "es": "Después de escuchar los comentarios, voy a probar ___."
   }
  }
 },
 "u4-delivery-methods": {
  "manuscript": {
   "example": {
    "en": "Jordan reads the award announcement exactly as written.",
    "es": "Jordan lee el anuncio del premio tal como está escrito."
   },
   "starter": {
    "en": "I would read a script when ___.",
    "es": "Leería un guion cuando ___."
   }
  },
  "memorized": {
   "example": {
    "en": "Imani recites a poem without looking at the page.",
    "es": "Imani recita un poema sin mirar la página."
   },
   "starter": {
    "en": "To remember the exact words, I ___.",
    "es": "Para recordar las palabras exactas, ___."
   }
  },
  "impromptu": {
   "example": {
    "en": "Maya draws a surprise topic and starts speaking right away.",
    "es": "Maya saca un tema al azar y empieza a hablar de inmediato."
   },
   "starter": {
    "en": "With no time to prepare, I’d begin with ___.",
    "es": "Sin tiempo para prepararme, empezaría con ___."
   }
  },
  "extemporaneous": {
   "example": {
    "en": "Mateo rehearses, then explains his idea from three cue words.",
    "es": "Mateo ensaya y luego explica su idea con tres palabras clave."
   },
   "starter": {
    "en": "I’ll prepare my points and leave room to ___.",
    "es": "Prepararé mis ideas y dejaré espacio para ___."
   }
  }
 },
 "u4-concrete-directions": {
  "concrete": {
   "example": {
    "en": "Jordan describes a rough gray stone that fits in his palm.",
    "es": "Jordan describe una piedra gris y áspera que le cabe en la mano."
   },
   "starter": {
    "en": "A concrete detail about this object is ___.",
    "es": "Un detalle concreto de este objeto es ___."
   }
  },
  "sequence": {
   "example": {
    "en": "Imani folds the paper before she cuts it.",
    "es": "Imani dobla el papel antes de cortarlo."
   },
   "starter": {
    "en": "Before you ___, make sure you ___.",
    "es": "Antes de ___, asegúrate de ___."
   }
  },
  "command": {
   "example": {
    "en": "Maya tells her partner, “Turn the page over.”",
    "es": "Maya le dice a su compañero «Dale la vuelta a la hoja»."
   },
   "starter": {
    "en": "Place ___ next to ___.",
    "es": "Coloca ___ junto a ___."
   }
  }
 },
 "u4-plan-process": {
  "process": {
   "example": {
    "en": "Mateo demonstrates each step of making a paper plane.",
    "es": "Mateo demuestra cada paso para hacer un avión de papel."
   },
   "starter": {
    "en": "The process begins when ___.",
    "es": "El proceso comienza cuando ___."
   }
  },
  "prop": {
   "example": {
    "en": "Jordan uses a basketball to show where his fingers go.",
    "es": "Jordan usa un balón de básquetbol para mostrar dónde coloca los dedos."
   },
   "starter": {
    "en": "I’ll use ___ to demonstrate ___.",
    "es": "Usaré ___ para demostrar ___."
   }
  },
  "chronological": {
   "example": {
    "en": "Imani shows a seed, a sprout and then a plant.",
    "es": "Imani muestra una semilla, luego un brote y por último una planta."
   },
   "starter": {
    "en": "The first stage is ___, followed by ___.",
    "es": "La primera etapa es ___ y después viene ___."
   }
  }
 },
 "u4-step-visuals": {
  "close-up": {
   "example": {
    "en": "Maya zooms in so the class can see the tiny knot.",
    "es": "Maya acerca la cámara para que la clase vea el pequeño nudo."
   },
   "starter": {
    "en": "I’ll show a close-up of ___ because ___.",
    "es": "Mostraré un primer plano de ___ porque ___."
   }
  },
  "caption": {
   "example": {
    "en": "Mateo labels a photo “The bridge after the storm.”",
    "es": "Mateo pone bajo una foto «El puente después de la tormenta»."
   },
   "starter": {
    "en": "This photo shows ___ during ___.",
    "es": "Esta foto muestra ___ durante ___."
   }
  },
  "orientation": {
   "example": {
    "en": "Jordan turns the tablet sideways to fit the whole bridge on screen.",
    "es": "Jordan gira la tableta para que se vea el puente completo."
   },
   "starter": {
    "en": "I chose this orientation so viewers can see ___.",
    "es": "Elegí esta orientación para que se vea ___."
   }
  }
 },
 "u4-props-and-speaking": {
  "visibility": {
   "example": {
    "en": "Imani checks whether the back row can read the poster.",
    "es": "Imani comprueba si se puede leer el cartel desde la última fila."
   },
   "starter": {
    "en": "To make this easier to see, I’ll ___.",
    "es": "Para que se vea mejor, voy a ___."
   }
  },
  "gesture": {
   "example": {
    "en": "Maya spreads her hands to show the size of a box.",
    "es": "Maya separa las manos para mostrar el tamaño de una caja."
   },
   "starter": {
    "en": "I can use my hands to show ___.",
    "es": "Puedo usar las manos para mostrar ___."
   }
  },
  "cue": {
   "example": {
    "en": "A green light tells Mateo to begin his demonstration.",
    "es": "Una luz verde le indica a Mateo que debe empezar la demostración."
   },
   "starter": {
    "en": "My cue to start the next step is ___.",
    "es": "Mi señal para empezar el siguiente paso es ___."
   }
  }
 },
 "u4-demo-rehearsal": {
  "backup-plan": {
   "example": {
    "en": "Jordan brings a printed chart in case the projector fails.",
    "es": "Jordan lleva una gráfica impresa por si falla el proyector."
   },
   "starter": {
    "en": "If ___ doesn’t work, I’ll ___.",
    "es": "Si falla ___, voy a ___."
   }
  },
  "troubleshooting": {
   "example": {
    "en": "Imani checks the cable when the screen goes blank.",
    "es": "Imani revisa el cable cuando la pantalla se queda en blanco."
   },
   "starter": {
    "en": "To find the problem, I’ll first check ___.",
    "es": "Para encontrar el problema, primero revisaré ___."
   }
  },
  "timing": {
   "example": {
    "en": "Maya times her demonstration and leaves a minute for questions.",
    "es": "Maya mide cuánto dura la demostración y deja un minuto para preguntas."
   },
   "starter": {
    "en": "I’ll spend about ___ on ___.",
    "es": "Dedicaré unos ___ a ___."
   }
  }
 },
 "u5-stories-attention": {
  "term-1": {
   "example": {
    "en": "Mateo tells how he went from missing the bus to making a new friend.",
    "es": "Mateo cuenta cómo perder el autobús lo llevó a hacer una nueva amistad."
   },
   "starter": {
    "en": "My story begins when ___.",
    "es": "Mi historia comienza cuando ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Jordan adds a short story about wearing two different shoes.",
    "es": "Jordan cuenta una breve historia sobre el día que llevó dos zapatos distintos."
   },
   "starter": {
    "en": "One moment that shows this is ___.",
    "es": "Un momento que muestra esto es ___."
   }
  }
 },
 "u5-choose-story": {
  "term-1": {
   "example": {
    "en": "Imani’s story about trying again explores persistence.",
    "es": "El relato de Imani sobre volver a intentarlo trata de la perseverancia."
   },
   "starter": {
    "en": "The idea running through my story is ___.",
    "es": "La idea que une mi historia es ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Maya shares what she learned but keeps her friend’s name private.",
    "es": "Maya cuenta lo que aprendió sin revelar el nombre de su amiga."
   },
   "starter": {
    "en": "A storyteller can protect someone’s privacy by ___.",
    "es": "Al contar una historia, se puede proteger la privacidad de alguien al ___."
   }
  }
 },
 "u5-narrative-arc": {
  "term-1": {
   "example": {
    "en": "The story changes when Mateo decides to ask for help.",
    "es": "La historia cambia cuando Mateo decide pedir ayuda."
   },
   "starter": {
    "en": "Everything changed when ___.",
    "es": "Todo cambió cuando ___."
   }
  },
  "term-2": {
   "example": {
    "en": "After the argument, the friends agree to take turns.",
    "es": "Después de la discusión, los amigos acuerdan turnarse."
   },
   "starter": {
    "en": "By the end, the characters ___.",
    "es": "Al final, los personajes ___."
   }
  }
 },
 "u5-vivid-details": {
  "term-1": {
   "example": {
    "en": "Imani describes the sharp smell of fresh orange peel.",
    "es": "Imani describe el aroma intenso de la cáscara de una naranja recién pelada."
   },
   "starter": {
    "en": "I could smell ___ as ___.",
    "es": "Sentí el olor de ___ mientras ___."
   }
  },
  "term-2": {
   "example": {
    "en": "“Ready?” Maya asked. “Almost,” Jordan replied.",
    "es": "«¿Ya estás?», preguntó Maya. «Casi», respondió Jordan."
   },
   "starter": {
    "en": "“___,” I said. My friend replied, “___.”",
    "es": "«___», dije. Mi amigo respondió «___»."
   }
  }
 },
 "u5-narrative-rehearsal": {
  "term-1": {
   "example": {
    "en": "The word “rain” reminds Mateo to tell the part about the storm.",
    "es": "La palabra «lluvia» le recuerda a Mateo la parte de la tormenta."
   },
   "starter": {
    "en": "My keyword ___ brings back the moment when ___.",
    "es": "Mi palabra clave ___ me recuerda el momento en que ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Jordan knows the story well and uses fresh wording each time.",
    "es": "Jordan conoce bien el relato y usa palabras distintas cada vez."
   },
   "starter": {
    "en": "I’ll tell this part in my own words using ___ as a cue.",
    "es": "Contaré esta parte a mi manera usando ___ como pista."
   }
  }
 },
 "u6-understanding-persuasion": {
  "persuasion": {
   "example": {
    "en": "Imani gives two reasons to join a neighborhood cleanup.",
    "es": "Imani da dos razones para participar en una jornada de limpieza del barrio."
   },
   "starter": {
    "en": "I want listeners to consider ___ because ___.",
    "es": "Quiero que mi público considere ___ porque ___."
   }
  },
  "persuasive-goal": {
   "example": {
    "en": "Maya wants five classmates to sign up by Friday.",
    "es": "Maya quiere que cinco compañeros se inscriban a más tardar el viernes."
   },
   "starter": {
    "en": "After my speech, I hope listeners will ___.",
    "es": "Después de mi discurso, espero que el público ___."
   }
  },
  "attitude": {
   "example": {
    "en": "Mateo likes the idea of volunteering but worries about the time.",
    "es": "A Mateo le gusta la idea de ser voluntario, pero le preocupa el tiempo."
   },
   "starter": {
    "en": "Some listeners may feel ___ about ___.",
    "es": "Algunas personas pueden sentir ___ al pensar en ___."
   }
  },
  "audience-adaptation": {
   "example": {
    "en": "Jordan explains weekend shifts to classmates with busy weekdays.",
    "es": "Jordan explica los turnos de fin de semana a quienes tienen poco tiempo entre semana."
   },
   "starter": {
    "en": "Because my audience cares about ___, I’ll ___.",
    "es": "Como a mi público le importa ___, voy a ___."
   }
  }
 },
 "u6-ethos-pathos-logos": {
  "ethos": {
   "example": {
    "en": "Imani describes her bike repair training before demonstrating a repair.",
    "es": "Imani habla de su formación en mecánica de bicicletas antes de mostrar una reparación."
   },
   "starter": {
    "en": "I can build trust by sharing ___.",
    "es": "Puedo generar confianza al compartir ___."
   }
  },
  "pathos": {
   "example": {
    "en": "Maya tells how welcome she felt on her first day.",
    "es": "Maya cuenta lo bien recibida que se sintió el primer día."
   },
   "starter": {
    "en": "To help listeners feel ___, I could describe ___.",
    "es": "Para que el público sienta ___, podría describir ___."
   }
  },
  "logos": {
   "example": {
    "en": "Mateo compares prices to show which plan costs less.",
    "es": "Mateo compara precios para mostrar qué plan cuesta menos."
   },
   "starter": {
    "en": "The numbers support my point because ___.",
    "es": "Las cifras apoyan mi idea porque ___."
   }
  }
 },
 "u6-debatable-question": {
  "term-1": {
   "example": {
    "en": "Jordan proposes turning an empty lot into a garden.",
    "es": "Jordan propone convertir un terreno vacío en un huerto."
   },
   "starter": {
    "en": "I propose that our community ___.",
    "es": "Propongo que nuestra comunidad ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Imani’s classmates disagree about whether lunch should start earlier.",
    "es": "La clase de Imani debate si el almuerzo debería empezar antes."
   },
   "starter": {
    "en": "People might disagree about ___ because ___.",
    "es": "Puede haber desacuerdo sobre ___ porque ___."
   }
  }
 },
 "u6-claim-arguments": {
  "term-1": {
   "example": {
    "en": "Maya argues that a later bus would help club members.",
    "es": "Maya afirma que un autobús más tarde ayudaría a quienes participan en clubes."
   },
   "starter": {
    "en": "My claim is that ___.",
    "es": "Mi afirmación es que ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Mateo explains that a later bus would let students stay until clubs finish.",
    "es": "Mateo explica que un autobús más tarde permitiría quedarse hasta que terminen los clubes."
   },
   "starter": {
    "en": "This evidence supports my claim because ___.",
    "es": "Esta evidencia respalda mi afirmación porque ___."
   }
  }
 },
 "u6-evidence-map": {
  "term-1": {
   "example": {
    "en": "Jordan draws a line from each reason to a supporting fact.",
    "es": "Jordan une cada razón con un dato que la apoya."
   },
   "starter": {
    "en": "I connected ___ to ___ because ___.",
    "es": "Relacioné ___ con ___ porque ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Imani interviews a local shop owner about foot traffic.",
    "es": "Imani entrevista a un comerciante del barrio sobre cuántas personas pasan a pie por la zona."
   },
   "starter": {
    "en": "A local source I could ask about ___ is ___.",
    "es": "Una fuente local que podría consultar sobre ___ es ___."
   }
  }
 },
 "u6-sound-reasoning": {
  "term-1": {
   "example": {
    "en": "Maya sees wet umbrellas and thinks it probably rained.",
    "es": "Maya ve paraguas mojados y piensa que probablemente llovió."
   },
   "starter": {
    "en": "From ___, I infer that ___.",
    "es": "A partir de ___, deduzco que ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Mateo assumes one late train means every train is late.",
    "es": "Mateo supone que todos los trenes se retrasan porque uno llegó tarde."
   },
   "starter": {
    "en": "The weak step in this argument is ___.",
    "es": "El punto débil de este argumento es ___."
   }
  }
 },
 "u6-fallacies-ads": {
  "term-1": {
   "example": {
    "en": "A video shows a lost dog finding its family to stir hope.",
    "es": "Un video muestra a un perro perdido que vuelve con su familia para despertar esperanza."
   },
   "starter": {
    "en": "This scene makes viewers feel ___ by showing ___.",
    "es": "Esta escena hace que el público sienta ___ al mostrar ___."
   }
  },
  "term-2": {
   "example": {
    "en": "A baker describes years of testing recipes before recommending a flour.",
    "es": "Una panadera habla de sus años probando recetas antes de recomendar una harina."
   },
   "starter": {
    "en": "Viewers might trust this speaker because ___.",
    "es": "El público podría confiar en esta persona porque ___."
   }
  },
  "term-3": {
   "example": {
    "en": "A sign compares the cost of refilling a bottle with buying a new one.",
    "es": "Un letrero compara el costo de rellenar una botella con el de comprar otra."
   },
   "starter": {
    "en": "The comparison suggests ___ because ___.",
    "es": "La comparación sugiere ___ porque ___."
   }
  },
  "term-5": {
   "example": {
    "en": "A famous actor gives engine advice without any repair experience.",
    "es": "Un actor famoso da consejos sobre motores sin experiencia en mecánica."
   },
   "starter": {
    "en": "Before trusting this person on ___, I’d check ___.",
    "es": "Antes de confiar en esta persona sobre ___, comprobaría ___."
   }
  }
 },
 "u6-ad-social-pressure": {
  "term-1": {
   "example": {
    "en": "“Everyone wears these shoes, so you should too.”",
    "es": "«Todo el mundo usa estos zapatos, así que tú también deberías usarlos»."
   },
   "starter": {
    "en": "The ad uses the crowd’s choice to suggest ___.",
    "es": "El anuncio usa lo que elige la mayoría para sugerir ___."
   }
  },
  "term-2": {
   "example": {
    "en": "“Buy this planner or forget every assignment.”",
    "es": "«Compra esta agenda o se te olvidarán todas las tareas»."
   },
   "starter": {
    "en": "Another option the message leaves out is ___.",
    "es": "Otra opción que el mensaje omite es ___."
   }
  },
  "term-3": {
   "example": {
    "en": "A giant “Free” sign hides the tiny words “with purchase.”",
    "es": "Un anuncio enorme dice «Gratis», pero en letra pequeña añade «con tu compra»."
   },
   "starter": {
    "en": "The wording could make someone think ___.",
    "es": "Estas palabras podrían hacer pensar que ___."
   }
  },
  "term-4": {
   "example": {
    "en": "An ad shows a soaked backpack to make viewers worry about their books.",
    "es": "Un anuncio muestra una mochila empapada para que el público se preocupe por sus libros."
   },
   "starter": {
    "en": "The ad tries to make viewers fear ___.",
    "es": "El anuncio intenta que el público tema ___."
   }
  }
 },
 "u6-ad-ethical-persuasion": {
  "term-1": {
   "example": {
    "en": "A student asks 15 riders on one bus about the new route.",
    "es": "Un estudiante pregunta a 15 pasajeros de un autobús sobre la nueva ruta."
   },
   "starter": {
    "en": "The people included in this sample are ___.",
    "es": "Las personas de esta muestra son ___."
   }
  },
  "term-2": {
   "example": {
    "en": "“Of the 15 riders we asked, 10 preferred the new route.”",
    "es": "«De los 15 pasajeros que consultamos, 10 prefirieron la nueva ruta»."
   },
   "starter": {
    "en": "Among the people we asked, ___.",
    "es": "Entre las personas que consultamos, ___."
   }
  },
  "term-3": {
   "example": {
    "en": "A flyer says “90% agree” without saying how many people answered.",
    "es": "Un folleto dice «El 90 % está de acuerdo» sin indicar cuántas personas respondieron."
   },
   "starter": {
    "en": "To judge this number, I need to know ___.",
    "es": "Para evaluar esta cifra, necesito saber ___."
   }
  },
  "term-4": {
   "example": {
    "en": "A café lists the exact price and size of its small drink.",
    "es": "Una cafetería indica el precio y el tamaño exactos de su bebida pequeña."
   },
   "starter": {
    "en": "You can check my claim by ___.",
    "es": "Se puede verificar mi afirmación al ___."
   }
  }
 },
 "u6-persuasive-slides": {
  "term-1": {
   "example": {
    "en": "Jordan makes the event name large and the address smaller.",
    "es": "Jordan destaca el nombre del evento con letra grande y pone la dirección en letra más pequeña."
   },
   "starter": {
    "en": "I want viewers to notice ___ first because ___.",
    "es": "Quiero que el público vea primero ___ porque ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Imani puts the photographer’s name beside the image.",
    "es": "Imani coloca el nombre del fotógrafo junto a la imagen."
   },
   "starter": {
    "en": "The image on this slide comes from ___.",
    "es": "La imagen de esta diapositiva proviene de ___."
   }
  }
 },
 "u6-counterargument": {
  "term-1": {
   "example": {
    "en": "Maya explains why some neighbors oppose a new parking lot.",
    "es": "Maya explica por qué parte del vecindario se opone a un estacionamiento nuevo."
   },
   "starter": {
    "en": "Someone who disagrees might argue that ___.",
    "es": "Alguien que no esté de acuerdo podría decir que ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Mateo answers a cost concern by showing a lower supplier quote.",
    "es": "Mateo responde a una duda sobre el costo mostrando un presupuesto más bajo."
   },
   "starter": {
    "en": "That concern matters, yet the evidence shows ___.",
    "es": "Esa preocupación importa, pero la evidencia indica que ___."
   }
  }
 },
 "u6-persuasive-closing": {
  "term-1": {
   "example": {
    "en": "Jordan closes with “One seed today, a shady street tomorrow.”",
    "es": "Jordan termina diciendo «Una semilla hoy, una calle con sombra mañana»."
   },
   "starter": {
    "en": "The final image I want to leave you with is ___.",
    "es": "La imagen final que quiero dejarles es ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Imani asks listeners to sign the volunteer list before leaving.",
    "es": "Imani pide al público que se apunte a la lista de voluntarios antes de salir."
   },
   "starter": {
    "en": "Before you leave today, please ___.",
    "es": "Antes de salir hoy, por favor ___."
   }
  }
 },
 "u6-persuasive-rehearsal": {
  "term-1": {
   "example": {
    "en": "Maya says, “The city’s June report lists three new bus stops.”",
    "es": "Maya dice «El informe de junio de la ciudad señala tres paradas nuevas»."
   },
   "starter": {
    "en": "In its report on ___, ___ explains that ___.",
    "es": "En su informe sobre ___, ___ explica que ___."
   }
  },
  "term-2": {
   "example": {
    "en": "Mateo replaces a vague promise with a clear date after practice.",
    "es": "Después de practicar, Mateo cambia una promesa vaga por una fecha concreta."
   },
   "starter": {
    "en": "After rehearsal, I changed ___ because ___.",
    "es": "Después del ensayo, cambié ___ porque ___."
   }
  }
 }
};
const supplemental={"u1-classroom-orientation":{"initiative":{"term":{"en":"initiative","es":"iniciativa"},"def":{"en":"Starting useful work without waiting to be told.","es":"Comenzar un trabajo útil sin esperar instrucciones."},"slug":"m1-1-initiative-imani"},"responsibility":{"term":{"en":"responsibility","es":"responsabilidad"},"def":{"en":"Taking ownership of your choices and work.","es":"Asumir tus decisiones y tu trabajo."},"slug":"m1-1-responsibility-maya"},"respect":{"term":{"en":"respect","es":"respeto"},"def":{"en":"Treating people and their ideas with dignity.","es":"Tratar a las personas y sus ideas con dignidad."},"slug":"m1-1-respect-mateo"},"accommodation":{"term":{"en":"accommodation","es":"adaptación"},"def":{"en":"An approved support that helps a learner access instruction.","es":"Un apoyo aprobado que facilita el acceso al aprendizaje."},"slug":"m1-1-accommodation-jordan"},"academic-integrity":{"term":{"en":"academic integrity","es":"integridad académica"},"def":{"en":"Honest work and credit for sources.","es":"Trabajo honesto y atribución de las fuentes."},"slug":"m1-1-academic-integrity-imani"},"paraphrase":{"term":{"en":"paraphrase","es":"paráfrasis"},"def":{"en":"Restate an idea in your own words and credit it.","es":"Expresar una idea con tus propias palabras y atribuirla."},"slug":"m1-1-paraphrase-maya"},"oral-citation":{"term":{"en":"oral citation","es":"cita oral"},"def":{"en":"Name your source while speaking.","es":"Nombrar tu fuente al hablar."},"slug":"m1-1-oral-citation-mateo"},"deadline":{"term":{"en":"deadline","es":"plazo"},"def":{"en":"The date or time work is due.","es":"La fecha u hora de entrega de un trabajo."},"slug":"m1-1-deadline-jordan"}},"u1-respectful-audience":{"audience":{"term":{"en":"audience","es":"público"},"def":{"en":"The people receiving a message.","es":"Las personas que reciben un mensaje."},"slug":"m1-2-audience-imani"},"respect":{"term":{"en":"respect","es":"respeto"},"def":{"en":"Treating others with consideration and dignity.","es":"Tratar a otras personas con consideración y dignidad."},"slug":"m1-2-respect-maya"},"distraction":{"term":{"en":"distraction","es":"distracción"},"def":{"en":"Something that draws attention away from the speaker or message.","es":"Algo que desvía la atención del orador o del mensaje."},"slug":"m1-2-distraction-mateo"}},"u1-symbols-and-meaning":{"symbol":{"term":{"en":"symbol","es":"símbolo"},"def":{"en":"A learned sign used to represent something.","es":"Signo aprendido que se usa para representar algo."},"slug":"m1-3-symbol-jordan"},"thought-reference":{"term":{"en":"thought / reference","es":"pensamiento / referencia"},"def":{"en":"The concept someone associates with a symbol.","es":"Concepto que alguien asocia con un símbolo."},"slug":"m1-3-thought-reference-imani"},"referent":{"term":{"en":"referent","es":"referente"},"def":{"en":"The particular thing a sign refers to.","es":"Aquello concreto a lo que se refiere un signo."},"slug":"m1-3-referent-maya"},"convention":{"term":{"en":"convention","es":"convención"},"def":{"en":"A shared, learned way of using a sign.","es":"Forma compartida y aprendida de usar un signo."},"slug":"m1-3-convention-mateo"},"denotation":{"term":{"en":"denotation","es":"denotación"},"def":{"en":"A conventional literal meaning.","es":"Significado literal convencional."},"slug":"m1-3-denotation-jordan"},"connotation":{"term":{"en":"connotation","es":"connotación"},"def":{"en":"An association linked to a word or sign.","es":"Asociación vinculada a una palabra o signo."},"slug":"m1-3-connotation-imani"},"context":{"term":{"en":"context","es":"contexto"},"def":{"en":"Circumstances that help shape interpretation.","es":"Circunstancias que influyen en la interpretación."},"slug":"m1-3-context-maya"}},"u1-keyword-rehearsal":{"keyword":{"term":{"en":"key word","es":"palabra clave"},"def":{"en":"A brief word or phrase that cues an idea.","es":"Una palabra o frase breve que recuerda una idea."},"slug":"m1-10-keyword-jordan"},"speaking-outline":{"term":{"en":"speaking outline","es":"esquema de exposición"},"def":{"en":"A brief plan used while delivering a speech.","es":"Un plan breve que se usa al presentar un discurso."},"slug":"m1-10-speaking-outline-imani"},"extemporaneous":{"term":{"en":"extemporaneous delivery","es":"expresión extemporánea"},"def":{"en":"Prepared speaking using brief notes and flexible wording.","es":"Expresión oral preparada con notas breves y palabras flexibles."},"slug":"m1-10-extemporaneous-maya"},"central-idea":{"term":{"en":"central idea","es":"idea central"},"def":{"en":"One sentence that states the main message of your speech.","es":"Una oración que expresa el mensaje principal de tu discurso."},"slug":"m1-10-central-idea-mateo"}}};
const standalone={
 'message':['u1-transactional-communication','message'],
 'audience':['u1-respectful-audience','audience'],
 'purpose':['u2-topic-and-purpose','specific-purpose'],
 'symbol':['u1-symbols-and-meaning','symbol'],
 'connotation':['u1-symbols-and-meaning','connotation'],
 'denotation':['u1-symbols-and-meaning','denotation']
};
const aliases={'mensaje':'message','publico':'audience','audiencia':'audience','proposito':'purpose','simbolo':'symbol','connotacion':'connotation','denotacion':'denotation','comunicacion verbal':'verbal communication','comunicacion no verbal':'nonverbal communication','inflexion de la voz':'inflection','interpretacion':'interpretation'};
const extras={
 'verbal communication':['“Please bring your notebook” uses words to make a request.','«Trae tu cuaderno, por favor» expresa una petición con palabras.','The words I would use are ___.','Las palabras que usaría son ___.'],
 'nonverbal communication':['Maya waves to welcome a visitor.','Maya saluda con la mano a una visita.','Without speaking, I can show ___ by ___.','Sin hablar, puedo mostrar ___ al ___.'],
 'inflection':['Mateo raises his pitch at the end of “Today?”','Mateo sube el tono al final de «¿Hoy?».','My voice goes up or down when I say ___.','Mi voz sube o baja cuando digo ___.'],
 'interpretation':['Jordan thinks a wave means hello, then checks.','Jordan cree que el gesto es un saludo y lo confirma.','I think this means ___ because ___.','Creo que esto significa ___ porque ___.']
};
function get(id,k){return entries[id]?.[k]}
function byName(name){
 const key=aliases[name]||name;
 if(standalone[key])return get(...standalone[key]);
 const x=extras[key];if(x)return {example:{en:x[0],es:x[1]},starter:{en:x[2],es:x[3]}};
}
function label(field,l){return field==='example'?(l==='es'?'Ejemplo':'Example'):(l==='es'?'Completa la frase':'Try saying it')}
function append(parent,row,l){
 if(!row)return;
 for(const field of ['example','starter']){
   const line=document.createElement('span');line.className='slWp slWp-'+field;line.lang=l;
   const b=document.createElement('b');b.textContent=label(field,l);line.append(b,document.createTextNode(row[field][l]));parent.append(line);
 }
}
function html(id,k,l){
 const row=get(id,k);if(!row)return '';
 const box=document.createElement('div');append(box,row,l);return box.innerHTML;
}
function extraDeck(parent,id,l,skip=[]){
 if(!parent||!supplemental[id]||parent.querySelector('.slWpMore'))return;
 const more=document.createElement('details');more.className='slWpMore';
 const head=document.createElement('summary');head.textContent=l==='es'?'Más vocabulario para practicar':'More words to practice';more.append(head);
 for(const [k,v] of Object.entries(supplemental[id])){
   if(skip.includes(k))continue;
   const item=document.createElement('details'),title=document.createElement('summary'),def=document.createElement('p');
   title.textContent=v.term[l]+' · '+v.term[l==='en'?'es':'en'];def.textContent=v.def[l];
   const img=document.createElement('img');img.src='media/vocabulary/'+v.slug+'.webp';img.loading='lazy';img.alt='';img.width=92;img.height=61;
   title.prepend(img);item.append(title,def);append(item,get(id,k),l);more.append(item);
 }
 parent.append(more);
}
w.SLWordPractice={get,byName,append,html,extraDeck};
if(typeof document==='undefined'||!document.head)return;
const css=document.createElement('style');css.textContent=`
body .slWp,#sl2 .slWp,#sl2 .vv .vvFlip .slWp,#sl2 .lesson79 .adFlip .slWp{display:block;box-sizing:border-box;max-width:100%;padding:10px 13px;line-height:1.45;text-align:left;border-radius:11px;font-size:16px;font-weight:450;letter-spacing:normal;overflow-wrap:anywhere;white-space:normal;background:rgba(123,111,195,.11);color:inherit;margin:8px 0}
body .slWp b,#sl2 .slWp b{display:block;font-size:14px;line-height:1.35;margin-bottom:3px;font-weight:750}
#sl2 .vv .vvFlip .slWp{margin:0 14px;align-self:stretch}
body .slWp-starter,#sl2 .slWp-starter,#sl2 .vv .vvFlip .slWp-starter,#sl2 .lesson79 .adFlip .slWp-starter{background:rgba(29,161,144,.12);border-inline-start:3px solid #219483}
#sl2 .vv .vvFlip[aria-expanded=true]{padding-top:16px}
#sl2 .lr-flashback:has(.slWp),#sl2 .d1-fc-back:has(.slWp){max-height:none;height:auto;overflow:visible}
.slWpMore{margin-block:14px;padding:12px;border-radius:14px;border:1px solid #9089b4}
.slWpMore summary{cursor:pointer;font-weight:650;line-height:1.4}
.slWpMore details{margin-top:12px}.slWpMore summary img{vertical-align:middle;border-radius:8px;margin-right:10px}
`;document.head.append(css);
})(window);
