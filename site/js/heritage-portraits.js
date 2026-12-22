/* Heritage Speeches portraits: collection → person's exact name → picture. A person without an entry shows initials.
   Each picture also needs its record in data/art-placements.json (folder media/heritage/).
   "Name": { src: "media/heritage/heritage-000.webp", credit: "Creator", license: "CC BY 2.0",
             licenseUrl: "https://creativecommons.org/licenses/by/2.0/", page: "https://…source page…", cropped: true, resized: true, colorized: true } (the last three only when they apply) */
const HERITAGE_PORTRAITS = {
 hispanic: {
  "César Chávez": {"src": "media/heritage/heritage-000.webp", "credit": "Cornelius M. Keyes / EPA, U.S. National Archives", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:C%C3%A9sar_Ch%C3%A1vez%2C_1972_%28cropped%29.jpg"},
  "Dolores Huerta": {"src": "media/heritage/heritage-001.webp", "credit": "Tom Hilton", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Dolores_Huerta_(27357470045).jpg", "cropped": true, "resized": true},
  "Sylvia Méndez": {"src": "media/heritage/heritage-002.webp", "credit": "Bob Nichols / USDA", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://www.flickr.com/photos/usdagov/15336247446", "resized": true},
  "Jovita Idar": {"src": "media/heritage/heritage-003.webp", "credit": "Unknown photographer", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Jovita_Id%C3%A1r_portrait%2C_c._1905.jpg"},
  "Héctor P. García": {"src": "media/heritage/heritage-004.webp", "credit": "Jay Phagan from Taft, Texas", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Hector_P._Garcia_%286479061327%29_%28cropped%29.jpg"},
  "Arturo Schomburg": {"src": "media/heritage/heritage-006.webp", "credit": "Unknown photographer", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Arturo_Alfonso_Schomburg.jpg"},
  "Simón Bolívar": {"src": "media/heritage/heritage-007.webp", "credit": "Luis Enrique Toro Moreno, painting, 1922", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Sim%C3%B3n_Bol%C3%ADvar._Toro_Moreno%2C_Luis._1922%2C_Legislative_Palace%2C_La_Paz.png"},
  "Benito Juárez": {"src": "media/heritage/heritage-008.webp", "credit": "Library of Congress, Prints and Photographs Division, unidentified photographer", "license": "No known copyright restrictions", "page": "https://www.loc.gov/item/2005683081/", "resized": true},
  "José Martí": {"src": "media/heritage/heritage-009.webp", "credit": "Cuba. Secretaría de Instrucción Pública y Bellas Artes.", "license": "CC0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "page": "https://commons.wikimedia.org/wiki/File:Jos%C3%A9_Mart%C3%AD_retrato_hecho_en_M%C3%A9xico_1875.jpg"},
  "Rigoberta Menchú": {"src": "media/heritage/heritage-010.webp", "credit": "David Ross", "license": "CC0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "page": "https://commons.wikimedia.org/wiki/File:RIGOBERTA_MENCH%C3%9A.png"},
  "Sonia Sotomayor": {"src": "media/heritage/heritage-012.webp", "credit": "The Official White House Photostream", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Sonia_Sotomayor_portrait.jpg"},
  "Dennis Chávez": {"src": "media/heritage/heritage-013.webp", "credit": "Harris & Ewing / Library of Congress", "license": "No known copyright restrictions", "page": "https://commons.wikimedia.org/wiki/File:Dennis_Chavez_cph.3b20083.jpg", "resized": true},
  "Romualdo Pacheco": {"src": "media/heritage/heritage-014.webp", "credit": "Daniel Greene", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Portrait_of_Romualdo_Pacheco_%28cropped%29.png"},
  "Henry Cisneros": {"src": "media/heritage/heritage-015.webp", "credit": "CityView", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:HenryCisnerosLibraryHIGHRES.JPG"},
  "Ileana Ros-Lehtinen": {"src": "media/heritage/heritage-016.webp", "credit": "United States Congress", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Ileana_Ros-Lehtinen_official_photo.jpg"},
  "Lauro Cavazos": {"src": "media/heritage/heritage-017.webp", "credit": "Pete Souza / Ronald Reagan Presidential Library, C51448-7", "license": "Public domain", "page": "https://www.reaganlibrary.gov/galleries/1989-gallery", "cropped": true, "resized": true},
  "Antonia Novello": {"src": "media/heritage/heritage-018.webp", "credit": "Unknown photographer / NIH-NLM", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Antonia_Novello,_photo_portrait_as_surgeon_general.jpg", "resized": true},
  "Hilda Solis": {"src": "media/heritage/heritage-019.webp", "credit": "U.S. Department of Labor", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Hilda_Solis_Secr%C3%A9taire_au_travail.jpg"},
  "Serena Auñón-Chancellor": {"src": "media/heritage/heritage-020.webp", "credit": "NASA/Victor Zelentsov", "license": "NASA image guidelines", "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/", "page": "https://www.nasa.gov/image-article/expedition-56-crew-member-serena-aunon-chancellor-of-nasa/", "cropped": true, "resized": true},
  "Franklin Chang-Díaz": {"src": "media/heritage/heritage-021.webp", "credit": "NASA on The Commons", "license": "No known copyright restrictions", "page": "https://commons.wikimedia.org/wiki/File:Franklin_Chang-Diaz_%2829863225781%29.jpg"},
  "José Hernández": {"src": "media/heritage/heritage-022.webp", "credit": "NASA", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Jose_Hernandez_v2.jpg"},
  "Joseph Acaba": {"src": "media/heritage/heritage-023.webp", "credit": "NASA/Bill Ingalls", "license": "NASA image guidelines", "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/", "page": "https://www.nasa.gov/news-release/nasas-joe-acaba-to-serve-as-agencys-chief-astronaut/", "cropped": true, "resized": true},
  "Luis Walter Álvarez": {"src": "media/heritage/heritage-024.webp", "credit": "Donald Cooksey / Lawrence Berkeley National Laboratory", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Portrait_of_Luis_Alvarez.jpg", "resized": true},
  "Mario Molina": {"src": "media/heritage/heritage-025.webp", "credit": "Janwikifoto", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Mario_Molina_1c389_8387.jpg", "resized": true},
  "Severo Ochoa": {"src": "media/heritage/heritage-026.webp", "credit": "Irwin Gooen (NY University)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Severo_Ochoa_1958b.jpg"},
  "France Córdova": {"src": "media/heritage/heritage-027.webp", "credit": "National Science Foundation", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:France_A._Córdova_official_photo.jpg", "resized": true},
  "Baruj Benacerraf": {"src": "media/heritage/heritage-029.webp", "credit": "Unknown photographer / National Library of Medicine", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Baruj_Benacerraf_1969_(cropped).jpg", "resized": true},
  "Santiago Ramón y Cajal": {"src": "media/heritage/heritage-030.webp", "credit": "Unknown photographer", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:D._Santiago_Ramon_Y_Cajal.jpg", "resized": true},
  "Sandra Cisneros": {"src": "media/heritage/heritage-032.webp", "credit": "Syghost", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Natalia_Anciso_and_Sandra_Cisneros.jpg", "cropped": true, "resized": true},
  "Julia Alvarez": {"src": "media/heritage/heritage-033.webp", "credit": "Valerie Hinojosa", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Julia_Alvarez_2009_(cropped).jpg", "resized": true},
  "Esmeralda Santiago": {"src": "media/heritage/heritage-034.webp", "credit": "Frypie", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:0_Esmeralda_Santiago_126089.jpg", "resized": true},
  "Elizabeth Acevedo": {"src": "media/heritage/heritage-035.webp", "credit": "Avery Jensen", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:D03_9515_Elizabeth_Acevedo.jpg", "resized": true},
  "Gary Soto": {"src": "media/heritage/heritage-037.webp", "credit": "Library of Congress", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Gary_Soto_speaks_at_the_2001_National_Book_Festival.jpg", "resized": true},
  "Rudolfo Anaya": {"src": "media/heritage/heritage-038.webp", "credit": "Peter Norby", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Rudolfo_Anaya_(264693897).jpg", "resized": true},
  "Juan Felipe Herrera": {"src": "media/heritage/heritage-039.webp", "credit": "Dan Vera (Danvera)", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:JuanFelipeHerrera_UCDC.jpg", "resized": true},
  "Gabriel García Márquez": {"src": "media/heritage/heritage-040.webp", "credit": "Festival Internacional de Cine en Guadalajara", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Gabriel_Garcia_Marquez2_(2009).jpg", "resized": true},
  "Isabel Allende": {"src": "media/heritage/heritage-041.webp", "credit": "Paal Leveraas", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Isabel_allende.jpg", "resized": true},
  "Pablo Neruda": {"src": "media/heritage/heritage-042.webp", "credit": "Library of Congress, Prints & Photographs Division (photographer not identified)", "license": "No known copyright restrictions", "page": "https://www.loc.gov/item/2015647037/", "cropped": true, "resized": true},
  "Gabriela Mistral": {"src": "media/heritage/heritage-043.webp", "credit": "Unknown photographer; published by Hispanic Society of America (1921)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Gabriela_Mistral.jpg", "resized": true},
  "Jorge Luis Borges": {"src": "media/heritage/heritage-044.webp", "credit": "Annemarie Heinrich", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Jorge_Luis_Borges.jpg", "resized": true},
  "Octavio Paz": {"src": "media/heritage/heritage-045.webp", "credit": "Jonn Leffmann", "license": "CC BY 3.0", "licenseUrl": "https://creativecommons.org/licenses/by/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Octavio_Paz_-_1988_Malm%C3%B6.jpg"},
  "Diego Rivera": {"src": "media/heritage/heritage-047.webp", "credit": "Carl Van Vechten / Library of Congress", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Diego_Rivera_1932.jpg", "resized": true},
  "Judith Baca": {"src": "media/heritage/heritage-048.webp", "credit": "Rosemary Kaul, Los Angeles Times / UCLA Library", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Judith_Baca.jpg", "resized": true},
  "Jean-Michel Basquiat": {"src": "media/heritage/heritage-049.webp", "credit": "Galerie Bruno Bischofberger", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Basquiat1984.tif", "resized": true},
  "Fernando Botero": {"src": "media/heritage/heritage-050.webp", "credit": "Roel", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Fernando_Botero.jpg", "resized": true},
  "Pablo Picasso": {"src": "media/heritage/heritage-051.webp", "credit": "Unknown photographer (1908)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Portrait_de_Picasso,_1908.jpg", "resized": true},
  "Salvador Dalí": {"src": "media/heritage/heritage-052.webp", "credit": "Allan Warren", "license": "CC BY 3.0", "licenseUrl": "https://creativecommons.org/licenses/by/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Salvador_Dali_in_chair_Allan_Warren.jpg", "resized": true},
  "Francisco Goya": {"src": "media/heritage/heritage-053.webp", "credit": "Francisco de Goya (1795 self-portrait print)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Goya_selfportrait.jpg", "resized": true},
  "Celia Cruz": {"src": "media/heritage/heritage-054.webp", "credit": "John Mathew Smith & www.celebrity-photos.com", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Celia_Cruz_(2000).jpg", "resized": true},
  "Tito Puente": {"src": "media/heritage/heritage-055.webp", "credit": "Raul Rodriguez Jr.", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:TitoPuente.jpg", "resized": true},
  "Selena Quintanilla": {"src": "media/heritage/heritage-056.webp", "credit": "Unknown photographer (1987 press photo)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Selena_Quintanilla_1987.jpg", "resized": true, "colorized": true},
  "Carlos Santana": {"src": "media/heritage/heritage-057.webp", "credit": "Magikman6386", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Carlos_Santana_2005.jpg", "resized": true},
  "Gloria Estefan": {"src": "media/heritage/heritage-058.webp", "credit": "Pete Souza / Official White House Photo", "license": "Public domain", "page": "https://obamawhitehouse.archives.gov/photos-and-video/photogallery/performance-white-house-fiesta-latina/", "cropped": true, "resized": true},
  "Ritchie Valens": {"src": "media/heritage/heritage-059.webp", "credit": "General Artists Corporation", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Ritchie_Valens_1959_press_photo.jpg"},
  "Linda Ronstadt": {"src": "media/heritage/heritage-060.webp", "credit": "Larry Bessel / Los Angeles Times Photographic Archive, UCLA Library Special Collections", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/", "page": "https://digital.library.ucla.edu/catalog/ark:/21198/zz0002pw37", "cropped": true, "resized": true},
  "Rubén Blades": {"src": "media/heritage/heritage-061.webp", "credit": "Gage Skidmore", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Ruben_Blades_by_Gage_Skidmore.jpg", "resized": true},
  "Shakira": {"src": "media/heritage/heritage-062.webp", "credit": "Junta de Andalucía", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:2023-11-16_Gala_de_los_Latin_Grammy%2C_03_%28cropped%2902.jpg"},
  "Marc Anthony": {"src": "media/heritage/heritage-063.webp", "credit": "Tony Dandrades", "license": "CC BY 3.0", "licenseUrl": "https://creativecommons.org/licenses/by/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Interview_with_Marc_Anthony_%28cropped%29.png"},
  "Juan Gabriel": {"src": "media/heritage/heritage-064.webp", "credit": "Press photo, BMG International", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Juan_Gabriel_in_1985_%28cropped%29.jpg"},
  "Bad Bunny": {"src": "media/heritage/heritage-065.webp", "credit": "Los Capos del Genero TV", "license": "CC BY 3.0", "licenseUrl": "https://creativecommons.org/licenses/by/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Bad_Bunny_concierto_Ecuador_2.jpg", "resized": true},
  "Pablo Casals": {"src": "media/heritage/heritage-066.webp", "credit": "Bain News Service / Library of Congress", "license": "No known copyright restrictions", "page": "https://commons.wikimedia.org/wiki/File:Pablocasals_(cropped).jpg", "resized": true},
  "Gustavo Dudamel": {"src": "media/heritage/heritage-067.webp", "credit": "Gustavo Dudamel (as credited on Commons)", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Gustavo_Dudamel.jpeg", "resized": true},
  "Rita Moreno": {"src": "media/heritage/heritage-068.webp", "credit": "Jack de Nijs / Anefo, Nationaal Archief", "license": "CC0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "page": "https://commons.wikimedia.org/wiki/File:Rita_Moreno_(1963).jpg", "resized": true},
  "Lin-Manuel Miranda": {"src": "media/heritage/heritage-069.webp", "credit": "U.S. Department of the Treasury", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Lin-Manuel_Miranda.jpg", "resized": true},
  "Desi Arnaz": {"src": "media/heritage/heritage-070.webp", "credit": "General Artists Corporation (management)", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Desi_Arnaz_1950.JPG", "resized": true},
  "Anthony Quinn": {"src": "media/heritage/heritage-071.webp", "credit": "Unknown photographer", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Anthony_Quinn_around_the_1960s.jpg"},
  "Jennifer Lopez": {"src": "media/heritage/heritage-072.webp", "credit": "PA2 Anastasia Burns, U.S. Coast Guard", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:JenniferLopez.jpg", "resized": true},
  "America Ferrera": {"src": "media/heritage/heritage-073.webp", "credit": "Michelle Larche, U.S. Air Force", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:America_Ferrera,_June_2010.jpg", "resized": true},
  "Eva Longoria": {"src": "media/heritage/heritage-074.webp", "credit": "Alain Zirah", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Eva_Longoria.jpg", "cropped": true, "resized": true},
  "Oscar Isaac": {"src": "media/heritage/heritage-075.webp", "credit": "Philip Romano", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:OscarIsaac.jpg", "resized": true},
  "Pedro Pascal": {"src": "media/heritage/heritage-076.webp", "credit": "Gage Skidmore", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Pedro_Pascal_(14588037218).jpg", "cropped": true, "resized": true},
  "Guillermo del Toro": {"src": "media/heritage/heritage-077.webp", "credit": "Boungawa", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Guillermo_del_Toro_2023_%28cropped%29.jpg"},
  "Roberto Clemente": {"src": "media/heritage/heritage-078.webp", "credit": "Associated Press, photographer unknown", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Roberto_Clemente_(cropped).jpg", "resized": true},
  "Fernando Valenzuela": {"src": "media/heritage/heritage-079.webp", "credit": "Jim Accordino", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Fernando_Valenzuela_in_bullpen.jpg", "resized": true},
  "David Ortiz": {"src": "media/heritage/heritage-080.webp", "credit": "Keith Allison", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:David_Ortiz1.jpg", "resized": true},
  "Albert Pujols": {"src": "media/heritage/heritage-081.webp", "credit": "Barbara moore", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Albert_Pujols_in_2009_(3854091492)_(cropped).jpg", "resized": true},
  "Lee Treviño": {"src": "media/heritage/heritage-082.webp", "credit": "Keith Allison", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Lee_Trevino.jpg", "resized": true},
  "Nancy Lopez": {"src": "media/heritage/heritage-083.webp", "credit": "Ted Van Pelt", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:NancyLopezGolfer.jpg", "cropped": true, "resized": true},
  "Anthony Muñoz": {"src": "media/heritage/heritage-084.webp", "credit": "Cheryle Rivas, U.S. Army", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Anthony_Mu%C3%B1oz_2015.jpg", "resized": true},
  "Oscar De La Hoya": {"src": "media/heritage/heritage-085.webp", "credit": "Salvation Army USA West", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Oscar_de_la_Hoya_2014_%28cropped%29.jpg"},
  "Laurie Hernandez": {"src": "media/heritage/heritage-086.webp", "credit": "Gage Skidmore", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Laurie_Hernandez_by_Gage_Skidmore.jpg", "resized": true},
  "Mary Joe Fernández": {"src": "media/heritage/heritage-087.webp", "credit": "robbiesaurus", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Mary_Joe_Fernandez_(USA)_(9679236797).jpg", "cropped": true, "resized": true},
  "Rafael Nadal": {"src": "media/heritage/heritage-088.webp", "credit": "Carine06", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Rafael_Nadal_(27211303890).jpg", "cropped": true, "resized": true},
  "Lionel Messi": {"src": "media/heritage/heritage-089.webp", "credit": "Kirill Venediktov / soccer.ru", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_2018.jpg", "resized": true},
  "Diego Maradona": {"src": "media/heritage/heritage-090.webp", "credit": "Мысякин Александр", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "page": "https://commons.wikimedia.org/wiki/File:DiegoMaradona.jpg", "resized": true},
  "Sergio “Checo” Pérez": {"src": "media/heritage/heritage-091.webp", "credit": "XaviYuahanda", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Sergio_P%C3%A9rez_2019_%28cropped%29.jpg"},
  "Jaime Escalante": {"src": "media/heritage/heritage-092.webp", "credit": "Los Angeles Times", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/", "page": "https://commons.wikimedia.org/wiki/File:Jaime_Escalante_teaching%2C_1983_%28cropped%29.jpg"},
  "Roy Benavidez": {"src": "media/heritage/heritage-093.webp", "credit": "Veterans Affairs/ United States Army", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:MSG_Benavidez.image.jpg"},
  "Macario García": {"src": "media/heritage/heritage-094.webp", "credit": "United States Department of Defense", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Marcario_Garcia.jpg", "resized": true},
  "Roberto Goizueta": {"src": "media/heritage/heritage-095.webp", "credit": "White House Photographic Office · Courtesy Ronald Reagan Library, nlc37256.19", "license": "Public domain", "page": "https://www.jimmycarterlibrary.gov/exhibit40-rrplm", "cropped": true, "resized": true},
  "José Andrés": {"src": "media/heritage/heritage-096.webp", "credit": "Official White House photo", "license": "Public domain", "page": "https://gwtoday.gwu.edu/jose-andres-awarded-presidential-medal-freedom", "cropped": true, "resized": true},
  "Jorge Ramos": {"src": "media/heritage/heritage-097.webp", "credit": "Gage Skidmore", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "page": "https://commons.wikimedia.org/wiki/File:Jorge_Ramos_(23708193404).jpg", "cropped": true, "resized": true},
  "Guy Gabaldon": {"src": "media/heritage/heritage-098.webp", "credit": "Sgt. Adam R. Mancini, U.S. Army", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Guy_Gabaldon_dod_20040915.jpg", "cropped": true, "resized": true}
 },
 black: {}
};

for(const [group,pics] of Object.entries({
 "black": {
  "Frederick Douglass": {
   "src": "media/heritage/b-0.webp",
   "credit": "George Kendall Warren (1834–1884)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Frederick_Douglass_(circa_1879)_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Harriet Tubman": {
   "src": "media/heritage/b-1.webp",
   "credit": "Powelson, Benjamin F. 1823 - 1885",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Carte-de-visite_portrait_of_Harriet_Tubman_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Sojourner Truth": {
   "src": "media/heritage/b-2.webp",
   "credit": "Randall Studio",
   "license": "CC0 1.0",
   "page": "https://commons.wikimedia.org/wiki/File:Sojourner_Truth,_1870_(cropped,_restored).jpg",
   "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
   "resized": true
  },
  "Martin Luther King Jr.": {
   "src": "media/heritage/b-3.webp",
   "credit": "Yoichi Okamoto (1915–1985)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Martin_Luther_King,_Jr._and_Lyndon_Johnson_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Rosa Parks": {
   "src": "media/heritage/b-4.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Rosa_Parks,_November_1956_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Malcolm X": {
   "src": "media/heritage/b-5.webp",
   "credit": "Eddie Adams (1933–2004)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Malcolm_X_1964_press_photo_(cropped)_(lighting_diff).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Ida B. Wells": {
   "src": "media/heritage/b-6.webp",
   "credit": "Original: Mary Garrity Restored by Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Mary_Garrity_-_Ida_B._Wells-Barnett_-_Google_Art_Project_-_restoration_crop.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "John Lewis": {
   "src": "media/heritage/b-7.webp",
   "credit": "United States House of Representatives",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:John_Lewis-2006_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Fannie Lou Hamer": {
   "src": "media/heritage/b-8.webp",
   "credit": "Warren K. Leffler, U.S. News & World Report Magazine; Restored by Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Fannie_Lou_Hamer_1964-08-22.png",
   "licenseUrl": "",
   "resized": true
  },
  "Ella Baker": {
   "src": "media/heritage/b-9.webp",
   "credit": "Jewish Daily Forward",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Ella_J._Baker_1953_Edit_(HQ).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Bayard Rustin": {
   "src": "media/heritage/b-10.webp",
   "credit": "Leffler, Warren K., photographer; cropped by Beyond My Ken ( talk ) 09:59, 25 November 2010 (UTC)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:BayardRustinAug1963-LibraryOfCongress_crop.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "W. E. B. Du Bois": {
   "src": "media/heritage/b-11.webp",
   "credit": "James E. Purdy (1858–1933)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:W.E.B._Du_Bois_by_James_E._Purdy,_1907_(3x4).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Thurgood Marshall": {
   "src": "media/heritage/b-12.webp",
   "credit": "Robert S. Oakes",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Thurgood-marshall-2.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Constance Baker Motley": {
   "src": "media/heritage/b-13.webp",
   "credit": "Walter Albertin (World Telegram & Sun); restored by Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Mrs._Constance_B._Motley,_first_woman_Senator,_21st_Senatorial_District,_N.Y.,_raising_hand_in_V_sign.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Shirley Chisholm": {
   "src": "media/heritage/b-14.webp",
   "credit": "Thomas J. O'Halloran, U.S. News & World Reports. Light restoration by Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Shirley_Chisholm.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Barbara Jordan": {
   "src": "media/heritage/b-15.webp",
   "credit": "Bernard Gotfryd (1924–2016)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Barbara_Jordan,_Congresswoman,_1972-78_(cropped).tif",
   "licenseUrl": "",
   "resized": true
  },
  "Barack Obama": {
   "src": "media/heritage/b-16.webp",
   "credit": "Official White House Photo by Pete Souza",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:President_Barack_Obama.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Katherine Johnson": {
   "src": "media/heritage/b-17.webp",
   "credit": "NASA",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Katherine_Johnson_1983.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Mary Jackson": {
   "src": "media/heritage/b-18.webp",
   "credit": "NASA Langley Research Center, Bob Nye",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Mary_Jackson_1979_Portrait_(LRC-1979-B701_P_F002-07086).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Mae Jemison": {
   "src": "media/heritage/b-19.webp",
   "credit": "NASA",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Mae_Carol_Jemison.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Guion Bluford": {
   "src": "media/heritage/b-20.webp",
   "credit": "NASA; retouched by Cofeeandcrumbs",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Guion_Bluford.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "George Washington Carver": {
   "src": "media/heritage/b-21.webp",
   "credit": "not listed; restored by Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:George_Washington_Carver_c1910_-_Restoration.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Charles Drew": {
   "src": "media/heritage/b-22.webp",
   "credit": "Associated Photographic Services, Inc",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Portrait_of_Charles_Drew.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Daniel Hale Williams": {
   "src": "media/heritage/b-23.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Daniel_Hale_Williams.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Mary McLeod Bethune": {
   "src": "media/heritage/b-24.webp",
   "credit": "Carl Van Vechten (1880–1964)",
   "license": "No known copyright restrictions",
   "page": "https://commons.wikimedia.org/wiki/File:Mary_McLeod_Bethune_by_Carl_Van_Vechten.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Booker T. Washington": {
   "src": "media/heritage/b-25.webp",
   "credit": "Harris & Ewing",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Booker_T_Washington_retouched_flattened-crop.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Carter G. Woodson": {
   "src": "media/heritage/b-26.webp",
   "credit": "Addison N. Scurlock (1883–1964)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Dr._Carter_G._Woodson_(1875-1950),_Carter_G._Woodson_Home_National_Historic_Site,_1915._(18f7565bf62142c0ad7fff83701ca5f6).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Ruby Bridges": {
   "src": "media/heritage/b-27.webp",
   "credit": "Texas A&M University-Commerce Marketing Communications Photography",
   "license": "CC BY 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Ruby_Bridges_(16264182739).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
   "resized": true
  },
  "Langston Hughes": {
   "src": "media/heritage/b-28.webp",
   "credit": "Carl Van Vechten",
   "license": "No known copyright restrictions",
   "page": "https://commons.wikimedia.org/wiki/File:Langston_Hughes_by_Carl_Van_Vechten_Trim.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Gwendolyn Brooks": {
   "src": "media/heritage/b-29.webp",
   "credit": "ACME Newspictures",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Gwendolyn_Brooks_ACME_1950.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Maya Angelou": {
   "src": "media/heritage/b-30.webp",
   "credit": "Clinton Library",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Angelou_at_Clinton_inauguration_(cropped_2).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Toni Morrison": {
   "src": "media/heritage/b-31.webp",
   "credit": "John Mathew Smith ( celebrity-photos.com )",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Toni_Morrison.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  },
  "James Baldwin": {
   "src": "media/heritage/b-32.webp",
   "credit": "Allan warren",
   "license": "CC BY-SA 3.0",
   "page": "https://commons.wikimedia.org/wiki/File:James_Baldwin_37_Allan_Warren_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
   "resized": true
  },
  "Zora Neale Hurston": {
   "src": "media/heritage/b-33.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Hurston-Zora-Neale-LOC.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Phillis Wheatley": {
   "src": "media/heritage/b-34.webp",
   "credit": "Attributed to Scipio Moorhead",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Phillis_Wheatley_frontispiece.jpg",
   "licenseUrl": "",
   "resized": true,
   "historic": true
  },
  "Amanda Gorman": {
   "src": "media/heritage/b-35.webp",
   "credit": "Chairman of the Joint Chiefs of Staff from Washington D.C, United States",
   "license": "CC BY 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Amanda_Gorman_2021_(3x4_crop).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
   "resized": true
  },
  "Louis Armstrong": {
   "src": "media/heritage/b-36.webp",
   "credit": "Harry Warnecke and Gus Schoenbaechler",
   "license": "CC0 1.0",
   "page": "https://commons.wikimedia.org/wiki/File:Louis_Armstrong_in_Color_(restored).jpg",
   "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
   "resized": true
  },
  "Charlie Parker": {
   "src": "media/heritage/b-37.webp",
   "credit": "William P. Gottlieb (1917–2006)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Portrait_of_Charlie_Parker_in_1947.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Count Basie": {
   "src": "media/heritage/b-38.webp",
   "credit": "English: Photograph by James J. Kriegsmann . Distributed by Willard Alexander, Inc. James J. Kriegsmann (1909–1994)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Count_Basie_(1955_Kriegsmann_portrait_-_square_crop).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Ella Fitzgerald": {
   "src": "media/heritage/b-39.webp",
   "credit": "Carl Van Vechten (1880–1964)",
   "license": "No known copyright restrictions",
   "page": "https://commons.wikimedia.org/wiki/File:Ella_Fitzgerald_6_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Marian Anderson": {
   "src": "media/heritage/b-40.webp",
   "credit": "Carl Van Vechten",
   "license": "No known copyright restrictions",
   "page": "https://commons.wikimedia.org/wiki/File:Marian_Anderson_by_Carl_Van_Vechten_(cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Aretha Franklin": {
   "src": "media/heritage/b-41.webp",
   "credit": "Atlantic Records",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Aretha_Franklin_1968.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Gordon Parks": {
   "src": "media/heritage/b-42.webp",
   "credit": "Iris Schneider, Los Angeles Times",
   "license": "CC BY 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Gordon_Parks,_1984_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
   "resized": true
  },
  "Sidney Poitier": {
   "src": "media/heritage/b-43.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Sidney_Poitier_1968.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Jackie Robinson": {
   "src": "media/heritage/b-44.webp",
   "credit": "Harry Warnecke, Frank Livia, Robert F. Cranston and William Klein",
   "license": "CC0 1.0",
   "page": "https://commons.wikimedia.org/wiki/File:Jackie_Robinson,_NPG_97_135.jpg",
   "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
   "resized": true
  },
  "Buck O’Neil": {
   "src": "media/heritage/b-45.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Buck_O'Neil.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Jesse Owens": {
   "src": "media/heritage/b-46.webp",
   "credit": "Acme News Photos",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Jesse_Owens_1936.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Wilma Rudolph": {
   "src": "media/heritage/b-47.webp",
   "credit": "Lindeboom, Henk / Anefo",
   "license": "CC BY-SA 3.0",
   "page": "https://commons.wikimedia.org/wiki/File:Wilma_Rudolph_1960.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
   "resized": true
  },
  "Muhammad Ali": {
   "src": "media/heritage/b-48.webp",
   "credit": "Ira Rosenberg",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Muhammad_Ali_NYWTS.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Madam C. J. Walker": {
   "src": "media/heritage/b-49.webp",
   "credit": "Addison N. Scurlock (1883–1964)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Madam_C._J._Walker_by_Addison_N._Scurlock.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Ketanji Brown Jackson": {
   "src": "media/heritage/b-50.webp",
   "credit": "Fred Schilling / United States Supreme Court",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Ketanji_Brown_Jackson_official_SCOTUS_portrait.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Mildred Loving": {
   "src": "media/heritage/b-51.webp",
   "credit": "United Press International",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Mildred_and_Richard_Loving_1967_by_UPI.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Linda Brown": {
   "src": "media/heritage/art-52.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Granville T. Woods": {
   "src": "media/heritage/b-53.webp",
   "credit": "William J. Simmons",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Woodsgr.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "James West": {
   "src": "media/heritage/b-54.webp",
   "credit": "Sonavi Labs",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:James_West_(professor)_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Nat Turner": {
   "src": "media/heritage/art-55.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": true
  },
  "Marcus Garvey": {
   "src": "media/heritage/b-56.webp",
   "credit": "Keystone View Company, restored by Creator:Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Marcus_Garvey,_%22Provisional_President_of_Africa%22,_by_the_Keystone_View_Company.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Medgar Evers": {
   "src": "media/heritage/b-57.webp",
   "credit": "Unknown; distributed by AP",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Medgar_Evers_press_photo.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Serena Williams": {
   "src": "media/heritage/b-58.webp",
   "credit": "AndrewHenkelman",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Serena-Smiling-2020.png",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Stephen Curry": {
   "src": "media/heritage/b-59.webp",
   "credit": "Clément Bardot",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Stephen_Curry,_Olympic_Games_2024_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Simone Biles": {
   "src": "media/heritage/b-60.webp",
   "credit": "Ocoudis",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Simone_Biles_National_Team_2024.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Lorraine Hansberry": {
   "src": "media/heritage/b-61.webp",
   "credit": "Jacket design not credited",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:%22The_Sign_in_Sidney_Brustein's_Window%22,_by_Lorraine_Hansberry_(cropped).tif",
   "licenseUrl": "",
   "resized": true
  },
  "Trevor Noah": {
   "src": "media/heritage/b-62.webp",
   "credit": "Web Summit Qatar",
   "license": "CC BY 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Trevor_Noah_(53554114243)_(portrait_crop).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
   "resized": true
  },
  "Spike Lee": {
   "src": "media/heritage/b-63.webp",
   "credit": "Montclair Film",
   "license": "CC BY 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Neil_Grabosky_-_Spike_Lee_-_NEG_0876_(54865282335)_(straightened_crop).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
   "resized": true
  },
  "Shonda Rhimes": {
   "src": "media/heritage/b-64.webp",
   "credit": "PhilipRomano",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:ShondaRhimes-byPhilipRomano2.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Wangari Maathai": {
   "src": "media/heritage/b-65.webp",
   "credit": "Kingkongphoto & www.celebrity-photos.com from Laurel  Maryland, USA",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Wangari_Maathai_in_2001.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  },
  "Russell Wilson": {
   "src": "media/heritage/b-66.webp",
   "credit": "All-Pro Reels",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Wilson_2021.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  },
  "Marsha P. Johnson": {
   "src": "media/heritage/art-67.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Michael Jackson": {
   "src": "media/heritage/b-68.webp",
   "credit": "Matthew Rolston; Distributed by Epic Records",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Michael_Jackson_1983_(3x4_cropped)_(contrast).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Lonnie Johnson": {
   "src": "media/heritage/b-69.webp",
   "credit": "Office of Naval Research",
   "license": "CC BY 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Lonnie_Johnson,_Office_of_Naval_Research_(crop).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
   "resized": true
  },
  "Rachel Robinson": {
   "src": "media/heritage/b-70.webp",
   "credit": "Kingkongphoto & www.celebrity-photos.com from Laurel  Maryland, USA",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Rachel_Robinson_1997.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  },
  "Bob Douglas": {
   "src": "media/heritage/art-71.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Patrisse Cullors": {
   "src": "media/heritage/b-72.webp",
   "credit": "The Laura Flanders Show",
   "license": "CC BY 3.0",
   "page": "https://commons.wikimedia.org/wiki/File:Patrisse_Cullors.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
   "resized": true
  },
  "Alicia Garza": {
   "src": "media/heritage/b-73.webp",
   "credit": "Citizen University",
   "license": "CC BY 3.0",
   "page": "https://commons.wikimedia.org/wiki/File:Alicia_Garza.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
   "resized": true
  },
  "Ayọ Tometi": {
   "src": "media/heritage/b-74.webp",
   "credit": "Web Summit - Photo by Stephen McCarthy/Web Summit via Sportsfile",
   "license": "CC BY 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Ay%E1%BB%8D_Tometi_-_2021_(51648565860)_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
   "resized": true
  },
  "Kamala Harris": {
   "src": "media/heritage/b-75.webp",
   "credit": "Lawrence Jackson ( fl. 1990–)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Kamala_Harris_Vice_Presidential_Portrait.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Nelson Mandela": {
   "src": "media/heritage/b-76.webp",
   "credit": "Kingkongphoto & www.celebrity-photos.com from Laurel",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Nelson_Mandela_1994.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  },
  "Nina Simone": {
   "src": "media/heritage/b-77.webp",
   "credit": "Gerrit de Bruin",
   "license": "CC BY 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Nina_Simone_-1969.jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
   "resized": true
  },
  "Mahalia Jackson": {
   "src": "media/heritage/b-78.webp",
   "credit": "Comet Photo AG (Zürich)",
   "license": "CC BY-SA 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Mahalia_Jackson_Com_L10-0125-0004.tif",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
   "resized": true
  },
  "Prince": {
   "src": "media/heritage/b-79.webp",
   "credit": "Unknown photographer · Warner-Elektra-Atlantic publicity image",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Prince_promo_picture_(1988%3B_cropped_and_retouched).png",
   "licenseUrl": "",
   "resized": true
  },
  "Billie Holiday": {
   "src": "media/heritage/b-80.webp",
   "credit": "William P. Gottlieb (1917–2006)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Portrait_of_Billie_Holiday_and_Mister,_Downbeat,_New_York,_N.Y.,_ca._Feb._1947_(LOC,_5020400274,_cropped).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Whitney Houston": {
   "src": "media/heritage/b-81.webp",
   "credit": "PH2 Mark Kettenhofen",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Whitney_Houston_(cropped3).JPEG",
   "licenseUrl": "",
   "resized": true
  },
  "Dorothy Vaughan": {
   "src": "media/heritage/b-82.webp",
   "credit": "NASA on The Commons",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Dorothy_Vaughan_2.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Sam Cooke": {
   "src": "media/heritage/b-83.webp",
   "credit": "RCA Victor Records",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Sam_Cooke_2.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Jesse Jackson": {
   "src": "media/heritage/b-84.webp",
   "credit": "Warren K. Leffler · edited by Fletcher6",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Jesse_Jackson,_half-length_portrait_of_Jackson_seated_at_a_table,_July_1,_1983_edit.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Clarence Lester": {
   "src": "media/heritage/b-85.webp",
   "credit": "Jet archive · Johnson Publishing Company",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Colonel_Clarence_Lester_by_ACME.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Claudette Colvin": {
   "src": "media/heritage/b-86.webp",
   "credit": "The Visibility Project, Claudette Colvin",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Claudette_Colvin.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Elizabeth Eckford": {
   "src": "media/heritage/b-87.webp",
   "credit": "Ira Wilmer Counts Jr. (1931–2001)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Elizabeth_Eckford.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Barbara Johns": {
   "src": "media/heritage/art-88.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Marley Dias": {
   "src": "media/heritage/b-89.webp",
   "credit": "WBLS 107.5 NYC",
   "license": "CC BY 3.0",
   "page": "https://commons.wikimedia.org/wiki/File:Marley_Dias.png",
   "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
   "resized": true
  },
  "Satchel Paige": {
   "src": "media/heritage/b-90.webp",
   "credit": "Los Angeles Times",
   "license": "CC BY 4.0",
   "page": "https://commons.wikimedia.org/wiki/File:Satchel_Paige_seated_next_to_bleachers_(1).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
   "resized": true
  },
  "Bessie Coleman": {
   "src": "media/heritage/b-91.webp",
   "credit": "Unknown",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Bessie_Coleman_in_1923.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Garrett Morgan": {
   "src": "media/heritage/art-92.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Benjamin Banneker": {
   "src": "media/heritage/art-93.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": true
  },
  "Althea Gibson": {
   "src": "media/heritage/b-94.webp",
   "credit": "Fred Palumbo (New York World-Telegram and the Sun staff photographer) Restored by: Adam Cuerden",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Althea_Gibson_in_1956_by_Fred_Palumbo_(NYWTS).jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Aaron Douglas": {
   "src": "media/heritage/b-95.webp",
   "credit": "Betsy Graves Reyneau (1889–1964)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Aaron_Douglas_-_NARA_-_559198.jpg",
   "licenseUrl": "",
   "resized": true,
   "historic": true
  },
  "Hattie McDaniel": {
   "src": "media/heritage/b-96.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Studio_publicity_Hattie_McDaniel.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Duke Ellington": {
   "src": "media/heritage/b-97.webp",
   "credit": "Unknown photographer",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Duke_Ellington_-_publicity.JPG",
   "licenseUrl": "",
   "resized": true
  },
  "August Wilson": {
   "src": "media/heritage/art-98.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Edmonia Lewis": {
   "src": "media/heritage/b-99.webp",
   "credit": "Henry Rocher (1824–1887)",
   "license": "Public domain",
   "page": "https://commons.wikimedia.org/wiki/File:Edmonia_Lewis_by_Henry_Rocher.jpg",
   "licenseUrl": "",
   "resized": true
  },
  "Hamilton Naki": {
   "src": "media/heritage/art-100.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Frederick McKinley Jones": {
   "src": "media/heritage/art-101.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Vivien Thomas": {
   "src": "media/heritage/art-102.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Levi Watkins Jr.": {
   "src": "media/heritage/b-103.webp",
   "credit": "Kingkongphoto & www.celebrity-photos.com from Laurel  Maryland, USA",
   "license": "CC BY-SA 2.0",
   "page": "https://commons.wikimedia.org/wiki/File:Levi_Watkins_(cropped).jpg",
   "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
   "resized": true
  }
 },
 "hispanic": {
  "Antonia Pantoja": {
   "src": "media/heritage/art-104.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Helen Rodríguez Trías": {
   "src": "media/heritage/art-105.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Guillermo González Camarena": {
   "src": "media/heritage/art-106.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Pam Muñoz Ryan": {
   "src": "media/heritage/art-107.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Rafaela “Lali” Garcia": {
   "src": "media/heritage/art-108.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Irene H. Ruiz": {
   "src": "media/heritage/art-109.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Paul Rojas": {
   "src": "media/heritage/art-110.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Frida Kahlo": {
   "src": "media/heritage/art-111.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Arturo Moreno": {
   "src": "media/heritage/art-112.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  },
  "Óscar Romero": {
   "src": "media/heritage/art-113.webp",
   "credit": "Speaking Lab · OpenAI ImageGen",
   "license": "Project illustration",
   "ai": true,
   "symbol": false
  }
 }
}))Object.assign(HERITAGE_PORTRAITS[group],pics);
