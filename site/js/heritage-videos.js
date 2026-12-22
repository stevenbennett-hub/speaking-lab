/* Videos on Heritage Speeches cards (heritage.html; Dec 22, 2026; development preview). Keyed by the exact name in heritage-data.js.
   start / end = seconds; tape = the same video in SpeechTube, so its notebook fits; linkOnly = YouTube does not allow it to play here.
   Titles come from YouTube, some shortened. Nothing is requested from YouTube until a student presses Play (js/heritage.js). */
const HERITAGE_VIDEOS={
hispanic:{
 "Jovita Idar":{"id":"lUzlBmlMw3E","t":"Jovita Idar’s fight for the rights of women and Mexican immigrants","ch":"PBS NewsHour"},
 "Simón Bolívar":{"id":"wxuxFg_8nkI","t":"Simón Bolívar, an American Liberator","ch":"NBC News Learn"},
 "Irene H. Ruiz":{"id":"49Y4cEXPtUE","linkOnly":1},
 "Carlos Santana":{"id":"fhTGZBJ5cB0","t":"Carlos Santana interview, 1971","ch":"ITALA"},
 "Pedro Pascal":{"id":"c56CMXhQakU","t":"Pedro Pascal’s Parents Were Political Refugees","ch":"Jimmy Kimmel Live"},
 "Óscar Romero":{"id":"IPMJ9UgkBgQ","t":"Oscar Romero: A life for God and the poor","ch":"CAFOD"},
 "Eva Longoria":{"id":"XPAOVf2WUjU","t":"Eva Longoria discusses Latino representation in Hollywood in new ABC Special","ch":"ABC News"},
 "Linda Ronstadt":{"id":"_Tc4e1KH0UU","t":"Linda Ronstadt speaks","ch":"CBS Sunday Morning"},
 "Hilda Solis":{"id":"CVSb8y8l5zs","t":"U.S. Secretary Hilda Solis: Past, Present and Future","ch":"Cal Poly Pomona"},
 "Héctor P. García":{"id":"QKXhX73tFaM","t":"Pioneer Hector Garcia: Hispanic Heritage 2013","ch":"VOACreative"},
 "Guillermo González Camarena":{"id":"HUW4G_N8nns","t":"Guillermo González Camarena, el color en la televisión","ch":"Gaceta UNAM","es":1},
 "José Hernández":{"id":"I84cCvWv1rE","t":"José Hernández: From Migrant Farmworker to NASA Astronaut","ch":"Collaborative Agency Group"},
 "Selena Quintanilla":{"id":"DvdAfRMgtUw","t":"Selena: Tejano Music Singer","ch":"Biography"},
 "Paul Rojas":{"id":"A8yJV8AK9h4","t":"Meet the Kansas City community leader who mobilized Latinos to vote","ch":"KMBC 9"},
 "Jennifer Lopez":{"id":"UCZfNoYEJKg","t":"Jennifer Lopez Talks New Venture To Support Latina Entrepreneurs","ch":"TODAY"},
 "Elizabeth Acevedo":{"id":"LRrL5gSkfzY","t":"‘The Poet X’ author Elizabeth Acevedo answers your questions","ch":"PBS NewsHour"}
},
black:{
 "Martin Luther King Jr.":{"id":"zgVrlx68v-0","start":91,"end":153,"t":"Martin Luther King’s Last Speech: I’ve Been to the Mountaintop","ch":"IBW21st","tape":"mountaintop","note":["Watch 1:31–2:33. On YouTube, stop at 2:33, before the news report about his assassination.","Mira de 1:31 a 2:33. En YouTube, detén el video en 2:33, antes de la noticia de su asesinato."]},
 "Malcolm X":{"id":"LIy1310vNJ8","start":162,"end":308,"t":"The Ballot or the Bullet","ch":"Malcolm X Files","tape":"ballot","note":["Starts at 2:42.","Empieza en 2:42."]},
 "Michael Jackson":{"id":"D3dup5NA9Y0","start":39,"t":"Michael Jackson: King of Pop","ch":"Biography"},
 "Spike Lee":{"id":"c1xIWIFslGc","t":"Spike Lee Learns of the Resilience of His Enslaved Ancestors","ch":"Ancestry"},
 "Shonda Rhimes":{"id":"J0fnvQklI-4","t":"Shonda Rhimes on ‘Queen Charlotte,’ creating ‘Grey’s Anatomy’","ch":"TODAY"},
 "John Lewis":{"id":"F-ZkDiOxdhg","t":"John Lewis Recalls the Bloody Fight for Civil Rights","ch":"American Experience | PBS"},
 "Muhammad Ali":{"id":"fSEj-I1S7Hs","t":"Muhammad Ali: In a Minute","ch":"ABC News"},
 "Aretha Franklin":{"id":"QfLu8dPfo0s","t":"The life of Aretha Franklin, in her own words","ch":"Washington Post"},
 "Amanda Gorman":{"id":"ePiZc5yP7KA","t":"Inaugural poet Amanda Gorman’s history making performance","ch":"CBS Mornings"}
}
};
