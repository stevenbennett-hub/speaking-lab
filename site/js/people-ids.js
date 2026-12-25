/* Permanent ids for the Black History Month people in 2.3–2.6.
   Older saves hold only positions in this list, so never reorder, rename or remove an id. Add new people at the end.
   Each page may list its people in any order: order() puts them back in this one before anything is saved or read. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.SLPeople = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const IDS = ['amanda-gorman', 'aretha-franklin', 'barack-obama', 'barbara-jordan', 'bayard-rustin', 'booker-t-washington', 'buck-oneil', 'carter-g-woodson', 'charles-drew', 'charlie-parker', 'constance-baker-motley', 'count-basie', 'daniel-hale-williams', 'ella-baker', 'ella-fitzgerald', 'fannie-lou-hamer', 'frederick-douglass', 'george-washington-carver', 'gordon-parks', 'guion-bluford', 'gwendolyn-brooks', 'harriet-tubman', 'ida-b-wells', 'jackie-robinson', 'james-baldwin', 'jesse-owens', 'john-lewis', 'katherine-johnson', 'langston-hughes', 'louis-armstrong', 'madam-c-j-walker', 'mae-jemison', 'malcolm-x', 'marian-anderson', 'martin-luther-king-jr', 'mary-jackson', 'mary-mcleod-bethune', 'maya-angelou', 'muhammad-ali', 'phillis-wheatley', 'rosa-parks', 'ruby-bridges', 'shirley-chisholm', 'sidney-poitier', 'sojourner-truth', 'thurgood-marshall', 'toni-morrison', 'w-e-b-du-bois', 'wilma-rudolph', 'zora-neale-hurston', 'ketanji-brown-jackson', 'mildred-loving', 'linda-brown', 'granville-t-woods', 'james-west', 'nat-turner', 'marcus-garvey', 'medgar-evers', 'serena-williams', 'stephen-curry', 'simone-biles', 'lorraine-hansberry', 'trevor-noah', 'spike-lee', 'shonda-rhimes', 'wangari-maathai', 'russell-wilson', 'marsha-p-johnson', 'michael-jackson', 'lonnie-johnson', 'rachel-robinson', 'bob-douglas', 'patrisse-cullors', 'alicia-garza', 'ayo-tometi', 'kamala-harris', 'nelson-mandela', 'nina-simone', 'mahalia-jackson', 'prince', 'billie-holiday', 'whitney-houston', 'dorothy-vaughan', 'sam-cooke', 'jesse-jackson', 'clarence-lester', 'claudette-colvin', 'elizabeth-eckford', 'barbara-johns', 'marley-dias', 'satchel-paige', 'bessie-coleman', 'garrett-morgan', 'benjamin-banneker', 'althea-gibson', 'aaron-douglas', 'hattie-mcdaniel', 'duke-ellington', 'august-wilson', 'edmonia-lewis', 'hamilton-naki', 'frederick-mckinley-jones', 'vivien-thomas', 'levi-watkins-jr'];
  const id = name => String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'ʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const at = x => IDS.indexOf(x), rank = x => at(x) < 0 ? IDS.length : at(x);
  /** Sort a page's own list, in place, into the permanent order. A missing or unknown person is an error, not a guess. */
  function order(list, name = x => x.n) {
    list.sort((a, b) => rank(id(name(a))) - rank(id(name(b))));
    list.forEach((x, i) => { if (i < IDS.length && id(name(x)) !== IDS[i] || i >= IDS.length) throw Error('People list does not match people-ids.js at ' + name(x)); });
    return list;
  }
  /** Saved choices as positions. Ids win; saves made before ids existed use their positions. */
  function picks(record) {
    const saved = Array.isArray(record?.people) ? record.people.map(at).filter(i => i >= 0) : [];
    const list = saved.length ? saved : (Array.isArray(record?.picks) ? record.picks : []).filter(i => Number.isInteger(i) && IDS[i]);
    return [...new Set(list)].slice(0, 2);
  }
  return { IDS, id, order, picks, ids: list => list.map(i => IDS[i]) };
});
